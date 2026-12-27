import { el, showToast, passwordFieldWithToggle } from '../../lib/dom.js';
import {
  signIn, signUp, confirmSignupCode, resendSignupCode, sendPasswordResetCode, resetPasswordWithCode, signOut,
  signInWithGoogle, callPublicLookup,
} from '../../lib/auth.js';
import { isPushLoginEnabled, requestPushApproval, verifyFallbackCode } from '../../lib/pushLogin.js';
import { friendlyError, toEnDigits } from '../../lib/utils.js';
import { autoEnableBiometricAfterLogin } from '../../lib/biometric.js';

const MESSENGER_HINTS = {
  telegram: 'آیدی عددی چت تلگرام (نه یوزرنیم @) — برای گرفتنش تو تلگرام به ربات @userinfobot پیام بدید و /start بزنید',
  bale: 'شماره موبایل یا آیدی چت بله', eitaa: 'آیدی چت/کانال ایتا',
  rubika: 'شناسه چت روبیکا', whatsapp: 'شماره موبایل واتساپ (با کد کشور)',
};

export function mountLogin(root, onSuccess) {
  let screen = 'login';
  let pendingSignupEmail = '';
  let forgotEmailResolved = '';
  let recoverySessionActive = false;

  function draw() {
    root.innerHTML = '';
    const card = el('div', { class: 'gate-card' });
    const wrap = el('div', { class: 'gate-screen' }, card);
    root.append(wrap);

    if (screen === 'login') drawLogin(card);
    else if (screen === 'register') drawRegister(card);
    else if (screen === 'confirmSignup') drawConfirmSignup(card);
    else if (screen === 'registerDone') drawRegisterDone(card);
    else if (screen === 'forgot1') drawForgot1(card);
    else if (screen === 'forgot2') drawForgot2(card);
  }

  function brand(subtitle) {
    return el('div', { class: 'brand' }, [
      el('div', { class: 'org' }, 'اداره صنعت، معدن و تجارت قروه'),
      el('div', { class: 'app' }, subtitle || 'ورود مسئول فنی/ایمنی/بهداشت'),
    ]);
  }

  function drawLogin(card) {
    const idInput = el('input', { type: 'text', dir: 'ltr', placeholder: 'ایمیل یا شماره عضویت نظام مهندسی' });
    const { wrap: passWrap, input: passInput } = passwordFieldWithToggle({ dir: 'ltr', placeholder: '••••••••' });
    const errBox = el('div', { class: 'gate-err' });
    const submitBtn = el('button', { class: 'btn btn-primary', style: 'margin-top:14px' }, 'ورود');

    // اگر Push پاسخ ندهد (مثلاً به‌خاطر تحریم/فیلترینگ)، این بخش خودکار ظاهر می‌شود و یک کد ۶ رقمی
    // که از طریق تلگرام فرستاده شده را می‌گیرد.
    const codeInput = el('input', { type: 'text', dir: 'ltr', placeholder: 'کد ۶ رقمی از تلگرام', maxlength: '6' });
    const codeErrBox = el('div', { class: 'gate-err' });
    const codeSubmitBtn = el('button', { type: 'button', class: 'btn btn-primary', style: 'margin-top:8px' }, 'تایید کد');
    // اگر کد اول (رسیدن دیرهنگام پیام، تایپ اشتباه، یا صرفاً منقضی‌شدن ۵ دقیقه‌ای) کار نکرد،
    // کاربر می‌تواند بدون واردکردن دوباره‌ی ایمیل/رمز عبور، یک کد تازه روی همان approval بگیرد —
    // قبلاً تنها راه این بود که کل فرم ورود را از نو انجام بدهد.
    const resendBtn = el('button', {
      type: 'button',
      class: 'btn btn-ghost',
      style: 'margin-top:6px',
    }, '📨 ارسال دوباره‌ی کد');
    let currentApprovalId = null;
    let resendCodeFn = null;
    resendBtn.addEventListener('click', async () => {
      if (!resendCodeFn) return;
      codeErrBox.textContent = '';
      resendBtn.disabled = true;
      const originalLabel = resendBtn.textContent;
      resendBtn.textContent = '⏳ در حال ارسال...';
      try {
        const result = await resendCodeFn();
        if (result.ok) {
          codeInput.value = '';
          showToast('✅ کد جدید از طریق تلگرام ارسال شد');
        } else {
          codeErrBox.textContent = 'ارسال کد جدید ناموفق بود — دوباره امتحان کنید';
        }
      } finally {
        resendBtn.disabled = false;
        resendBtn.textContent = originalLabel;
      }
    });
    const codeBox = el('div', { style: 'display:none;margin-top:14px;padding-top:14px;border-top:1px dashed var(--stone-200)' }, [
      el('div', { style: 'font-size:12px;color:var(--stone-600);margin-bottom:8px' },
        '📲 اعلان Push پاسخی نداشت — یک کد ۶ رقمی از طریق تلگرام برایتان فرستاده شد (تا ۵ دقیقه معتبر است).'),
      codeInput, codeErrBox, codeSubmitBtn, resendBtn,
    ]);
    let currentEmail = null;
    let loginCompleted = false;
    function finishSuccessfulLogin(email) {
      if (loginCompleted) return;
      loginCompleted = true;
      onSuccess();
      autoEnableBiometricAfterLogin(email).then((didEnable) => {
        if (didEnable) showToast('👆 ورود سریع با اثر انگشت/Face ID روی این دستگاه فعال شد');
      });
    }

    codeSubmitBtn.addEventListener('click', async () => {
      codeErrBox.textContent = '';
      if (!codeInput.value.trim() || !currentApprovalId) return;
      codeSubmitBtn.disabled = true; codeSubmitBtn.textContent = 'در حال بررسی...';
      try {
        const result = await verifyFallbackCode(currentApprovalId, codeInput.value.trim());
        if (!result.ok) {
          codeErrBox.textContent = result.expired
            ? 'مهلت این کد به پایان رسید — روی «ارسال دوباره‌ی کد» بزنید.'
            : 'کد نادرست است — مطمئن شوید آخرین پیام تلگرام را وارد کرده‌اید، یا کد جدید بگیرید.';
          return;
        }
        // قبلاً از اینجا به بعد فقط منتظر می‌ماندیم تا اشتراک Realtime (در requestPushApproval)
        // تغییر status به approved را تشخیص بدهد و از همان مسیر لاگین را کامل کند. اما Realtime
        // یک اتصال websocket پایدار است که در شبکه‌های با فیلترینگ/DPI معمولاً شکننده‌تر از یک
        // فراخوانی معمولی HTTPS عمل می‌کند — یعنی حتی وقتی سرور همین الان با موفقیت کد را تایید
        // کرده (نتیجهِ result.ok که همین بالا گرفتیم، مستقیم و قطعی است)، ممکن است این پیام
        // هیچ‌وقت از طریق Realtime به مرورگر نرسد و کاربر با «کد را وارد کردم ولی چیزی باز نشد»
        // مواجه شود. حالا مستقیم از همینجا (بدون نیاز به Realtime) لاگین را کامل می‌کنیم.
        if (currentEmail) finishSuccessfulLogin(currentEmail);
      } catch (err) {
        codeErrBox.textContent = err.message;
      } finally {
        codeSubmitBtn.disabled = false; codeSubmitBtn.textContent = 'تایید کد';
      }
    });

    submitBtn.addEventListener('click', async () => {
      errBox.textContent = '';
      codeBox.style.display = 'none';
      if (!idInput.value.trim() || !passInput.value) { errBox.textContent = 'ایمیل/شماره عضویت و رمز را وارد کنید'; return; }
      submitBtn.disabled = true; submitBtn.textContent = '⏳ در حال ورود...';
      try {
        const email = await signIn(idInput.value, passInput.value);
        currentEmail = email;
        if (await isPushLoginEnabled(email)) {
          submitBtn.textContent = '🔐 در انتظار تایید روی گوشی ثبت‌شده...';
          await waitForPushApproval(email, (approvalId, resendFn) => {
            currentApprovalId = approvalId;
            resendCodeFn = resendFn;
            codeBox.style.display = 'block';
            submitBtn.textContent = '📲 در انتظار کد تلگرام...';
          });
        }
        finishSuccessfulLogin(email);
      } catch (err) {
        // اگر لاگین از مسیر «تایید کد» (بالا) قبلاً با موفقیت کامل شده، این reject دیرهنگام
        // (که می‌تواند از سقف ۳۵ ثانیه‌ای یا حتی Realtime که با تأخیر resolve شده باشد) را نادیده می‌
        // گیریم — کاربر را با یک خطای گمراه‌کننده بعد از ورود موفق مواجه نکنیم.
        if (loginCompleted) return;
        errBox.textContent = err.pushDenied
          ? 'ورود از طریق اعلان رد شد.'
          : err.pushTimeout
            ? 'زمان تایید ورود به پایان رسید — دوباره تلاش کنید.'
            : friendlyError(err);
      } finally {
        if (!loginCompleted) { submitBtn.disabled = false; submitBtn.textContent = 'ورود'; }
      }
    });

    /** بعد از ورود موفق با رمز، اگر ورود با تایید Push روشن باشد، تا تایید/رد/انقضا صبر می‌کند.
     * یک سقف مطلق ۳۵ ثانیه‌ای بیرونی هم اینجا گذاشته شده — مستقل از هر منطق داخلی
     * requestPushApproval — چون حتی خودِ insert اولیه‌ی login_approvals (یک فراخوانی شبکه‌ای
     * دیگر، این‌بار نه از طریق Edge Function بلکه مستقیم Postgrest) هم می‌تواند تحت شرایط
     * شبکه‌ی مشابه گیر کند؛ این آخرین خط دفاع است تا در هر صورت رابط‌کاربری آزاد شود.
     * نکته‌ی مهم: اگر تا قبل از رسیدن به این سقف کد تلگرام برسد، فرایند واقعاً موفق پیشرفته، این
     * سقف مجبور بود همه‌چی را با خطا قطع کند (همان چیزی که در اسکرین‌شات کاربر می‌دید) — حتی اگر کاربر
     * داشت با خیال راحت کد تلگرام را می‌خواند و وارد می‌کرد. به‌محض رسیدن کد تلگرام (onAwaitingCode)، این
     * سقف را لغو می‌کنیم — از آن لحظه به بعد فقط مهلت واقعی ۵دقیقه‌ای تعیین‌کننده‌ی انقضاست. */
    async function waitForPushApproval(email, onAwaitingCode) {
      let hardDeadlineTimer = null;
      const hardDeadline = new Promise((_, reject) => {
        hardDeadlineTimer = setTimeout(() => reject(new Error('اتصال به سرور برقرار نشد — دوباره تلاش کنید (ممکن است فیلترینگ/شبکه باشد)')), 35000);
      });
      const inner = new Promise((resolve, reject) => {
        requestPushApproval(email, async (status, detail) => {
          if (status === 'approved') { resolve(); return; }
          await signOut();
          if (status === 'denied') { const e = new Error('denied'); e.pushDenied = true; reject(e); return; }
          if (status === 'timeout') { const e = new Error('timeout'); e.pushTimeout = true; reject(e); return; }
          reject(new Error(detail || 'push-error'));
        }, (approvalId, resendFn) => {
          clearTimeout(hardDeadlineTimer);
          onAwaitingCode(approvalId, resendFn);
        });
      });
      return Promise.race([inner, hardDeadline]);
    }

    const googleBtn = el('button', {
      type: 'button',
      class: 'btn btn-ghost',
      style: 'width:100%;justify-content:center',
    }, 'ورود سریع با گوگل');
    googleBtn.addEventListener('click', async () => {
      errBox.textContent = '';
      googleBtn.disabled = true;
      const originalLabel = googleBtn.textContent;
      googleBtn.textContent = 'در حال اتصال به گوگل...';
      try {
        await signInWithGoogle();
        // این پرچم فقط یک‌بار (در همین بوت بعدی) در main.js خوانده و پاک می‌شود — با آن تشخیص
        // داده می‌شود ورود از مسیر «سریع با گوگل» بوده، تا اگر گوشیی فعلی همان گوشیی
        // تایید‌شده (trusted_device_id) نباشد، به‌جای ورود مستقیم، کاربر به گرفتن عکس احراز هویت هدایت
        // شود.
        sessionStorage.setItem('samat_google_login', '1');
        onSuccess(); // فقط در حالت اندروید به اینجا می‌رسد؛ در وب صفحه ریدایری می‌شود
      } catch (err) {
        // قبلاً متن خام خطای GoTrue (مثل «invalid flow state, no valid flow state found») مستقیم
        // نشان داده می‌شد — کاربر معمولی نمی‌فهمید یعنی چه و فکر می‌کرد ورود با رمز خراب است.
        // حالا مثل بقیه‌ی فرم‌ها از friendlyError (که این پیام را هم می‌شناسد) استفاده می‌کنیم.
        if (!err.userCancelled) errBox.textContent = friendlyError(err);
      } finally {
        googleBtn.disabled = false;
        googleBtn.textContent = originalLabel;
      }
    });

    card.append(
      brand(),
      el('label', {}, 'ایمیل یا شماره عضویت'), idInput,
      el('label', {}, 'رمز عبور'), passWrap,
      errBox, submitBtn, codeBox,
      el('div', { style: 'text-align:center;color:var(--stone-400,#999);font-size:12px;margin:14px 0 6px' }, 'یا'),
      googleBtn,
      el('div', { class: 'gate-links' }, [
        el('a', { onclick: () => { screen = 'forgot1'; draw(); } }, 'فراموشی رمز عبور'),
        el('a', { onclick: () => { screen = 'register'; draw(); } }, 'ثبت‌نام مسئول فنی/ایمنی/بهداشت'),
      ]),
    );
  }

  function drawRegister(card) {
    const { wrap: passWrap, input: passInput } = passwordFieldWithToggle({ dir: 'ltr' });
    const { wrap: pass2Wrap, input: pass2Input } = passwordFieldWithToggle({ dir: 'ltr' });
    const f = {
      full_name: el('input', { type: 'text' }),
      national_code: el('input', { type: 'text', dir: 'ltr', maxlength: '10' }),
      phone: el('input', { type: 'text', dir: 'ltr' }),
      email: el('input', { type: 'email', dir: 'ltr' }),
      emailConfirm: el('input', { type: 'email', dir: 'ltr' }),
      pass: passInput,
      pass2: pass2Input,
      specialty: el('select', {}, [
        el('option', { value: 'استخراج' }, '⛏️ استخراج (مسئول فنی/ایمنی/بهداشت معدن)'),
        el('option', { value: 'اکتشاف' }, '🔍 اکتشاف'),
        el('option', { value: 'فرآوری' }, '⚗️ فرآوری'),
      ]),
      membership_no: el('input', { type: 'text', dir: 'ltr' }),
      license_no: el('input', { type: 'text', dir: 'ltr' }),
      mine_name: el('input', { type: 'text' }),
      contract_no: el('input', { type: 'text', dir: 'ltr' }),
      messenger: el('select', {}, Object.entries(MESSENGER_HINTS).map(([v, l]) => el('option', { value: v }, l.replace(/^آیدی |^شماره /, '')))),
      messenger_chat_id: el('input', { type: 'text', dir: 'ltr' }),
    };
    // چسباندن (paste) روی فیلد «تکرار ایمیل» را عمداً غیرفعال می‌کنیم — اگر کاربر بتواند همان
    // متنی که تایپ کرده (حتی با غلط تایپی) را در فیلد دوم هم paste کند، تکرار ایمیل هیچ محافظتی
    // اضافه نمی‌کند. وادار کردن به تایپ دوباره، دقیقاً همان مکانیزمی است که یک غلط تایپی مثل
    // «gorveh» به‌جای «qorveh» را می‌گیرد — چون تایپ کردن دقیقاً همان غلط برای بار دوم بعید است.
    f.emailConfirm.addEventListener('paste', (ev) => { ev.preventDefault(); showToast('⚠️ برای جلوگیری از غلط تایپی، ایمیل را در این فیلد دوباره تایپ کنید (نه Paste)'); });

    const messengerLabel = el('label', {}, MESSENGER_HINTS[f.messenger.value]);
    f.messenger.addEventListener('change', () => { messengerLabel.textContent = MESSENGER_HINTS[f.messenger.value]; });

    // به‌محض خروج از فیلد «شماره عضویت»، اگر در فهرست اعضای نظام مهندسی قروه پیدا شد، نام و
    // تلفن همراه پیشنهادی خودکار پیشنهاد داده می‌شود — کاربر می‌تواند تایید کند (ثبت‌نام سریع‌تر
    // انجام شود) یا رد کند و خودش دستی وارد/ویرایش کند.
    const memberLookupHint = el('div', { style: 'font-size:var(--text-xs);color:var(--stone-600);margin:-4px 0 4px' });
    let lastLookedUpNo = null;
    let membershipVerified = false;
    f.membership_no.addEventListener('blur', async () => {
      // کیبورد پیش‌فرض روی اکثر گوشی‌ها فارسی است، پس ورودی این فیلد اغلب با ارقام فارسی/عربی
      // (۰-۹ / ٠-٩) تایپ می‌شود. parseInt روی این ارقام مستقیماً NaN برمی‌گرداند (نه خطا، فقط
      // بی‌صدا شکست می‌خورد)، پس بدون این تبدیل، جست‌وجوی خودکار برای اکثر کاربران اصلاً اجرا
      // نمی‌شد و نام/تلفن هیچ‌وقت پر نمی‌شد. مقدار فیلد را هم با نسخه‌ی نرمال‌شده جایگزین می‌کنیم
      // تا چیزی که در ثبت‌نام (membership_no) ذخیره می‌شود هم همیشه با ارقام انگلیسی یکدست باشد.
      const cleaned = toEnDigits(f.membership_no.value.trim());
      if (cleaned !== f.membership_no.value) f.membership_no.value = cleaned;
      const no = parseInt(cleaned, 10);
      if (!Number.isFinite(no) || no === lastLookedUpNo) return;
      lastLookedUpNo = no;
      memberLookupHint.textContent = '⏳ در حال جست‌وجو در فهرست اعضای نظام مهندسی...';
      try {
        const data = await callPublicLookup('lookupEngineeringMember', { membershipNo: no });
        const member = data && data[0];
        if (!member) { memberLookupHint.textContent = ''; return; }
        const suggestedName = `${member.first_name} ${member.last_name}`.trim();
        const suggestedPhone = member.phone || '';
        const ok = window.confirm(`این مشخصات برای عضو شماره ${no} پیدا شد:\nنام: ${suggestedName}\nتلفن: ${suggestedPhone || '—'}\n\nاگه درستو «OK» بزنید تا خودکار پر بشه، وگرنه «Cancel» بزنید و خودتون دستی وارد کنید.`);
        if (ok) {
          f.full_name.value = suggestedName;
          if (suggestedPhone) f.phone.value = suggestedPhone;
          membershipVerified = true;
          memberLookupHint.textContent = '✅ نام و تلفن از فهرست اعضا پر شد — در صورت نیاز می‌توانید ویرایش کنید.';
        } else {
          membershipVerified = false;
          memberLookupHint.textContent = '';
        }
      } catch {
        memberLookupHint.textContent = '';
      }
    });

    const errBox = el('div', { class: 'gate-err' });
    const submitBtn = el('button', { class: 'btn btn-primary', style: 'margin-top:14px' }, 'ثبت‌نام');

    submitBtn.addEventListener('click', async () => {
      errBox.textContent = '';
      if (!f.full_name.value.trim() || !f.national_code.value.trim() || !f.phone.value.trim() || !f.email.value.trim() || !f.pass.value) {
        errBox.textContent = 'اطلاعات هویتی، ایمیل و رمز عبور را کامل کنید'; return;
      }
      if (f.email.value.trim().toLowerCase() !== f.emailConfirm.value.trim().toLowerCase()) {
        errBox.textContent = 'ایمیل و تکرار ایمیل یکسان نیستند — لطفاً دوباره چک کنید'; return;
      }
      if (f.pass.value.length < 6) { errBox.textContent = 'رمز عبور باید حداقل ۶ کاراکتر باشد'; return; }
      if (f.pass.value !== f.pass2.value) { errBox.textContent = 'تکرار رمز عبور با رمز عبور یکسان نیست'; return; }
      if (!/^\d{10}$/.test(f.national_code.value.trim())) { errBox.textContent = 'کد ملی باید ۱۰ رقم باشد'; return; }
      if (!f.membership_no.value.trim() || !f.license_no.value.trim() || !f.mine_name.value.trim() || !f.contract_no.value.trim() || !f.messenger_chat_id.value.trim()) {
        errBox.textContent = 'اطلاعات نظام مهندسی، معدن و شناسه پیام‌رسان را کامل کنید'; return;
      }
      // ربات تلگرام فقط با آیدی عددی چت می‌تواند پیام خصوصی بفرستد، نه یوزرنیم @ — بدون این
      // بررسی، ارسال کد ورود/یادآوری بی‌صدا (بدون خطای قابل‌مشاهده در همان لحظه) شکست می‌خورد.
      if (f.messenger.value === 'telegram' && !/^\d+$/.test(f.messenger_chat_id.value.trim())) {
        errBox.textContent = 'آیدی چت تلگرام باید فقط عدد باشد (نه یوزرنیم @) — از ربات @userinfobot تو تلگرام بگیرید'; return;
      }
      submitBtn.disabled = true; submitBtn.textContent = '⏳ در حال ارسال...';
      try {
        const result = await signUp({
          email: f.email.value.trim(), password: f.pass.value,
          full_name: f.full_name.value.trim(), phone: f.phone.value.trim(), national_code: f.national_code.value.trim(),
          membership_no: toEnDigits(f.membership_no.value.trim()), license_no: f.license_no.value.trim(),
          requested_mine_name: f.mine_name.value.trim(), contract_no: f.contract_no.value.trim(),
          tech_officer_specialty: f.specialty.value, preferred_messenger: f.messenger.value, messenger_chat_id: f.messenger_chat_id.value.trim(),
          membership_verified: membershipVerified,
        });
        if (result.needsEmailConfirm) {
          pendingSignupEmail = f.email.value.trim();
          screen = 'confirmSignup';
        } else {
          screen = 'registerDone';
        }
        draw();
      } catch (err) {
        errBox.textContent = friendlyError(err);
      } finally {
        submitBtn.disabled = false; submitBtn.textContent = 'ثبت‌نام';
      }
    });

    card.append(
      brand('ثبت‌نام'),
      el('label', {}, 'شماره عضویت نظام مهندسی (اول این را وارد کنید)'), f.membership_no, memberLookupHint,
      el('label', {}, 'نام و نام خانوادگی'), f.full_name,
      el('label', {}, 'کد ملی'), f.national_code,
      el('label', {}, 'تلفن همراه'), f.phone,
      el('label', {}, 'ایمیل'), f.email,
      el('label', {}, 'تکرار ایمیل (دوباره تایپ کنید، Paste غیرفعال است)'), f.emailConfirm,
      el('label', {}, 'رمز عبور'), passWrap,
      el('label', {}, 'تکرار رمز عبور'), pass2Wrap,
      el('label', {}, 'نوع تخصص'), f.specialty,
      el('label', {}, 'شماره پروانه اشتغال به کار'), f.license_no,
      el('label', {}, 'نام معدن/محدوده/واحدی که مسئولیتش با شماست'), f.mine_name,
      el('label', {}, 'شماره ثبت قرارداد نظام مهندسی'), f.contract_no,
      el('label', {}, 'پیام‌رسان برای اطلاع‌رسانی'), f.messenger,
      messengerLabel, f.messenger_chat_id,
      errBox, submitBtn,
      el('div', { class: 'gate-links', style: 'justify-content:center' }, [
        el('a', { onclick: () => { screen = 'login'; draw(); } }, '← بازگشت به ورود'),
      ]),
    );
  }

  function drawConfirmSignup(card) {
    const codeInput = el('input', { type: 'text', dir: 'ltr', placeholder: 'کد ۸ رقمی' });
    const errBox = el('div', { class: 'gate-err' });
    const submitBtn = el('button', { class: 'btn btn-primary', style: 'margin-top:14px' }, 'تایید کد');
    submitBtn.addEventListener('click', async () => {
      errBox.textContent = '';
      if (!codeInput.value.trim() || codeInput.value.trim().length < 4) { errBox.textContent = 'کد ارسال‌شده به ایمیل را کامل وارد کنید'; return; }
      try {
        await confirmSignupCode(pendingSignupEmail, codeInput.value);
        pendingSignupEmail = '';
        screen = 'registerDone';
        draw();
      } catch (err) {
        errBox.textContent = err.message;
      }
    });
    const resendBtn = el('button', { class: 'btn btn-ghost', style: 'margin-top:8px' }, 'ارسال دوباره کد');
    resendBtn.addEventListener('click', async () => {
      try { await resendSignupCode(pendingSignupEmail); showToast('✅ کد جدید ارسال شد'); } catch { errBox.textContent = 'خطا در ارسال دوباره'; }
    });
    card.append(
      brand('تایید ایمیل'),
      el('div', { style: 'font-size:var(--text-xs);color:var(--stone-600);margin-bottom:8px' }, `یک کد ۸ رقمی به ${pendingSignupEmail} ارسال شد.`),
      el('label', {}, 'کد تایید'), codeInput,
      errBox, submitBtn, resendBtn,
    );
  }

  function drawRegisterDone(card) {
    card.append(
      brand('ثبت‌نام انجام شد'),
      el('div', { style: 'text-align:center;padding:12px 0' }, [
        el('div', { style: 'font-size:32px' }, '✅'),
        el('div', { style: 'margin-top:8px;font-size:var(--text-sm)' }, 'اطلاعات شما جهت تایید برای ادمین شهرستان ارسال شد. بعد از تایید، از طریق تلگرام یا ایمیل به شما اطلاع‌رسانی خواهد شد.'),
      ]),
      el('button', { class: 'btn btn-primary', onclick: () => { screen = 'login'; draw(); } }, 'بازگشت به صفحه‌ی ورود'),
    );
  }

  function drawForgot1(card) {
    const idInput = el('input', { type: 'text', dir: 'ltr', placeholder: 'ایمیل یا شماره عضویت' });
    const errBox = el('div', { class: 'gate-err' });
    const sendBtn = el('button', { class: 'btn btn-primary', style: 'margin-top:14px' }, 'ارسال کد بازیابی');
    sendBtn.addEventListener('click', async () => {
      errBox.textContent = '';
      if (!idInput.value.trim()) { errBox.textContent = 'ایمیل خود را وارد کنید'; return; }
      sendBtn.disabled = true; sendBtn.textContent = '⏳ در حال ارسال...';
      try {
        forgotEmailResolved = await sendPasswordResetCode(idInput.value);
        recoverySessionActive = false;
        screen = 'forgot2';
        draw();
      } catch (err) {
        errBox.textContent = friendlyError(err);
      } finally {
        sendBtn.disabled = false; sendBtn.textContent = 'ارسال کد بازیابی';
      }
    });
    card.append(
      brand('بازیابی رمز عبور'),
      el('label', {}, 'ایمیل یا شماره عضویت'), idInput,
      errBox, sendBtn,
      el('div', { class: 'gate-links', style: 'justify-content:center' }, [el('a', { onclick: () => { screen = 'login'; draw(); } }, '← بازگشت به ورود')]),
    );
  }

  function drawForgot2(card) {
    const codeInput = el('input', { type: 'text', dir: 'ltr', placeholder: 'کد ۸ رقمی' });
    const { wrap: p1Wrap, input: p1 } = passwordFieldWithToggle({ dir: 'ltr' });
    const { wrap: p2Wrap, input: p2 } = passwordFieldWithToggle({ dir: 'ltr' });
    const errBox = el('div', { class: 'gate-err' });
    const submitBtn = el('button', { class: 'btn btn-primary', style: 'margin-top:14px' }, 'تغییر رمز عبور');
    submitBtn.addEventListener('click', async () => {
      errBox.textContent = '';
      if (!recoverySessionActive && (!codeInput.value.trim() || codeInput.value.trim().length < 4)) { errBox.textContent = 'کد ارسال‌شده به ایمیل را کامل وارد کنید'; return; }
      if (!p1.value || p1.value.length < 6) { errBox.textContent = 'رمز عبور باید حداقل ۶ کاراکتر باشد'; return; }
      if (p1.value !== p2.value) { errBox.textContent = 'تکرار رمز عبور با رمز عبور یکسان نیست'; return; }
      try {
        await resetPasswordWithCode(forgotEmailResolved, codeInput.value, p1.value, recoverySessionActive);
        screen = 'login';
        draw();
        showToast('✅ رمز عبور با موفقیت تغییر کرد — با رمز جدید وارد شوید');
      } catch (err) {
        errBox.textContent = err.message || friendlyError(err);
      }
    });
    card.append(
      brand('کد بازیابی'),
      el('label', {}, 'کد ارسال‌شده به ایمیل'), codeInput,
      el('label', {}, 'رمز عبور جدید'), p1Wrap,
      el('label', {}, 'تکرار رمز عبور جدید'), p2Wrap,
      errBox, submitBtn,
      el('div', { class: 'gate-links', style: 'justify-content:center' }, [el('a', { onclick: () => { screen = 'login'; draw(); } }, '← بازگشت به ورود')]),
    );
  }

  draw();
}
