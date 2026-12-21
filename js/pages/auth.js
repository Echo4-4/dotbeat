/* Login, Sign up, Forgot password */
(function () {
  const DB = window.DB, ic = DB.ic, esc = DB.esc;
  const collage = (title, sub) => {
    const arts = [...DB.D.albums, ...DB.D.playlists].slice(0, 15);
    return `<div class="coll" aria-hidden="true"><div class="g2">${arts.map((a) => DB.A(a.art, a.c1, a.c2)).join("")}</div>
      <div class="cp"><span class="tag">${ic("spark", 14)} Music for every moment</span><h1>${title}</h1><p style="color:#cfcfd6;max-width:420px">${sub}</p></div></div>`;
  };
  const sso = `<div class="soc"><button type="button" data-act="sso">${ic("globe", 18)}Google</button><button type="button" data-act="sso">${ic("headph", 18)}Apple</button></div><div class="or">or with email</div>`;
  const logo = `<a class="logo" href="#/login"><img src="logo.png" alt=""><span>Dot<b>Beat</b></span></a>`;

  DB.page("login", {
    title: "Log in", bare: true,
    render: () => `<div class="auth">${collage("Every beat,<br>every mood.", "Stream 80 million songs, follow the artists you love, and listen together with friends.")}
      <form class="fm" data-form="login" novalidate>${logo}
        <h1>Welcome back</h1><p class="mist">Log in to keep listening where you left off.</p>
        ${sso}
        <label class="lbl">Email or username<div class="in">${ic("mail", 18)}<input name="email" type="text" required autocomplete="username" value="${esc(DB.D.user.email)}"></div></label>
        <label class="lbl">Password<div class="in">${ic("lock", 18)}<input name="pw" type="password" required minlength="6" autocomplete="current-password" value="dotbeat2026"><button type="button" data-act="pwshow" aria-label="Show password">${ic("eye", 18)}</button></div></label>
        <div class="row jb" style="margin:-6px 0 18px"><label class="check" style="margin:0"><input type="checkbox" checked> Remember me</label><a class="see" href="#/forgot">Forgot password?</a></div>
        <button class="btn block" type="submit" style="height:50px">Log in</button>
        <p class="mist" style="text-align:center;margin-top:20px">New to DotBeat? <a class="see" href="#/signup">Create an account</a></p>
        <p class="mist sm" style="text-align:center;margin-top:24px"><a href="#/terms">Terms</a> · <a href="#/privacy">Privacy</a> · <a href="#/help">Help</a> · <a href="#/about">About</a></p>
      </form></div>`
  });

  DB.page("signup", {
    title: "Sign up", bare: true,
    render: () => `<div class="auth">${collage("Your sound<br>starts here.", "Create a free account. Upgrade to Premium anytime for offline listening and listening rooms.")}
      <form class="fm" data-form="signup">${logo}
        <h1>Create your account</h1><p class="mist">It takes less than a minute.</p>
        ${sso}
        <label class="lbl">Name<div class="in">${ic("user", 18)}<input name="name" required autocomplete="name" placeholder="Your name"></div></label>
        <label class="lbl">Email<div class="in">${ic("mail", 18)}<input name="email" type="email" required autocomplete="email" placeholder="you@example.com"></div></label>
        <label class="lbl">Password<div class="in">${ic("lock", 18)}<input name="pw" type="password" required minlength="8" autocomplete="new-password" placeholder="At least 8 characters" oninput="var s=0,v=this.value;if(v.length>=8)s++;if(/[A-Z]/.test(v))s++;if(/[0-9]/.test(v))s++;if(/[^A-Za-z0-9]/.test(v))s++;this.closest('label').nextElementSibling.dataset.s=v?Math.max(1,s):0;this.closest('label').nextElementSibling.nextElementSibling.textContent=['','Weak','Okay','Good','Strong'][v?Math.max(1,s):0]"><button type="button" data-act="pwshow" aria-label="Show password">${ic("eye", 18)}</button></div></label>
        <div class="pwm" data-s="0" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p class="sm mist" style="margin:-8px 0 12px" aria-live="polite"></p>
        <label class="check"><input type="checkbox" required> I agree to the <a class="see" href="#/terms">Terms</a> and <a class="see" href="#/privacy">Privacy Policy</a>.</label>
        <button class="btn block" style="height:50px">Create account</button>
        <p class="mist" style="text-align:center;margin-top:20px">Already have an account? <a class="see" href="#/login">Log in</a></p>
      </form></div>`
  });

  DB.page("forgot", {
    title: "Reset password", bare: true,
    render: () => `<div class="auth">${collage("We've got<br>you covered.", "Reset your password and get back to your music.")}
      <form class="fm" data-form="forgot">${logo}
        <h1>Forgot password?</h1><p class="mist">Enter your email and we'll send you a reset link.</p>
        <label class="lbl" style="margin-top:22px">Email<div class="in">${ic("mail", 18)}<input type="email" required autocomplete="email" placeholder="you@example.com"></div></label>
        <button class="btn block" style="height:50px">Send reset link</button>
        <p class="mist" style="text-align:center;margin-top:20px"><a class="see" href="#/login">${"←"} Back to log in</a></p>
      </form></div>`
  });
})();
