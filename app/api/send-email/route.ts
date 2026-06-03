// ────────────────────────────────────────────
// API Route: POST /api/send-email
// Gmail SMTP (nodemailer) 로 시장 요약 이메일 발송
// ────────────────────────────────────────────
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
  const GMAIL_USER = process.env.GMAIL_USER;
  const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;

  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
    return NextResponse.json(
      { error: "Gmail 환경 변수가 설정되지 않았습니다. (GMAIL_USER, GMAIL_APP_PASSWORD)" },
      { status: 500 }
    );
  }

  let body: { to: string; subject: string; text: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "요청 본문을 파싱할 수 없습니다." }, { status: 400 });
  }

  const { to, subject, text } = body;
  if (!to || !subject || !text) {
    return NextResponse.json({ error: "to, subject, text 필드가 필요합니다." }, { status: 400 });
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: GMAIL_USER,
      pass: GMAIL_APP_PASSWORD,
    },
  });

  try {
    await transporter.sendMail({
      from: `"해외매크로 대시보드" <${GMAIL_USER}>`,
      to,
      subject,
      text,
      // HTML 버전도 함께 발송 (줄바꿈 보존)
      html: `<pre style="font-family: 'Malgun Gothic', sans-serif; font-size: 13px; line-height: 1.8;">${text}</pre>`,
    });

    return NextResponse.json({ ok: true, message: "이메일 발송 완료" });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "알 수 없는 오류";
    return NextResponse.json({ error: `발송 실패: ${msg}` }, { status: 500 });
  }
}
