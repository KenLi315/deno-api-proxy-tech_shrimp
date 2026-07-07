const VALID_USER_ID = "demo001";
const VALID_PASSWORD = "Pass@123";

function jsonResponse(data: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

function loginPageHtml(): string {
  return `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>用戶登入</title>
  <style>
    :root { font-family: Arial, sans-serif; color-scheme: light dark; }
    body { margin: 0; display: grid; place-items: center; min-height: 100vh; background: #f5f7fb; }
    .card { width: min(92vw, 360px); background: #fff; color: #111; border-radius: 12px; padding: 24px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08); }
    h1 { margin: 0 0 16px; font-size: 22px; }
    label { display: block; margin-bottom: 6px; font-size: 14px; color: #444; }
    input { width: 100%; box-sizing: border-box; margin-bottom: 14px; border: 1px solid #ccc; border-radius: 8px; padding: 10px 12px; font-size: 14px; }
    button { width: 100%; border: 0; border-radius: 8px; padding: 10px; background: #2463eb; color: #fff; font-size: 15px; cursor: pointer; }
    button:disabled { background: #94a9df; cursor: not-allowed; }
    #result { margin-top: 12px; min-height: 18px; font-size: 14px; }
    .tip { margin-top: 16px; font-size: 12px; color: #666; }
  </style>
</head>
<body>
  <main class="card">
    <h1>系統登入</h1>
    <form id="loginForm">
      <label for="userId">登錄編號</label>
      <input id="userId" name="userId" required autocomplete="username" />
      <label for="password">密碼</label>
      <input id="password" name="password" type="password" required autocomplete="current-password" />
      <button id="submitBtn" type="submit">登入</button>
      <div id="result" aria-live="polite"></div>
    </form>
    <p class="tip">測試帳號：demo001 / Pass@123</p>
  </main>
  <script>
    const form = document.getElementById("loginForm");
    const result = document.getElementById("result");
    const submitBtn = document.getElementById("submitBtn");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      result.textContent = "";
      submitBtn.disabled = true;
      const userId = document.getElementById("userId").value;
      const password = document.getElementById("password").value;
      try {
        const res = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, password })
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          window.location.href = "/success";
          return;
        }
        result.style.color = "#c62828";
        result.textContent = data.message || "登入失敗";
      } catch (_err) {
        result.style.color = "#c62828";
        result.textContent = "系統錯誤，請稍後再試";
      } finally {
        submitBtn.disabled = false;
      }
    });
  </script>
</body>
</html>`;
}

function successPageHtml(): string {
  return `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>登入成功</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: Arial, sans-serif; background: #f4f8ff; }
    .ok { background: white; padding: 24px 32px; border-radius: 12px; box-shadow: 0 8px 20px rgba(0,0,0,.08); font-size: 28px; color: #196127; font-weight: 700; }
  </style>
</head>
<body><div class="ok">登入成功</div></body>
</html>`;
}

async function handleLogin(request: Request): Promise<Response> {
  if (request.method !== "POST") {
    return jsonResponse({ ok: false, message: "僅支援 POST" }, 405);
  }

  try {
    const body = await request.json();
    const userId = typeof body.userId === "string" ? body.userId.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!userId || !password) {
      return jsonResponse({ ok: false, message: "請輸入登錄編號及密碼" }, 400);
    }

    const isValid = userId === VALID_USER_ID && password === VALID_PASSWORD;
    if (!isValid) {
      return jsonResponse({ ok: false, message: "用戶資料不正確" }, 401);
    }

    return jsonResponse({ ok: true, message: "登入成功" });
  } catch (_error) {
    return jsonResponse({ ok: false, message: "請使用有效的 JSON" }, 400);
  }
}

async function handleRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);

  if (url.pathname === "/" || url.pathname === "/index.html") {
    return new Response(loginPageHtml(), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  if (url.pathname === "/success") {
    return new Response(successPageHtml(), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  if (url.pathname === "/api/login") {
    return handleLogin(request);
  }

  return new Response("Not Found", { status: 404 });
}

Deno.serve(handleRequest);