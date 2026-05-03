import { resend } from "../../configs/resend.config.js";
import { ENV } from "../../configs/env.config.js";

const sendEmail = async function ({ to, subject, html, text }) {
  try {
    if (!ENV.RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    const response = await resend.emails.send({
      from: ENV.FROM_EMAIL,
      to,
      subject,
      html,
      text,
    });

    if (response.error) {
      throw new Error(response.error.message || "Resend rejected the email request");
    }

    return response.data;
  } catch (error) {
    console.error("[RESEND] Error sending email:", {
      to,
      subject,
      errorMessage: error.message,
      errorName: error.name,
      errorStack: error.stack,
      fullError: error,
    });
    throw error;
  }
};
export default sendEmail;
