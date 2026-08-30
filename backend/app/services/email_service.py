from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
from app.core.config import settings


def send_email_alert(to_email: str, subject: str, message: str) -> bool:
    if not settings.SENDGRID_API_KEY or not to_email:
        return False
    try:
        mail = Mail(
            from_email=settings.SENDGRID_FROM_EMAIL,
            to_emails=to_email,
            subject=subject,
            plain_text_content=message,
        )
        sg = SendGridAPIClient(settings.SENDGRID_API_KEY)
        sg.send(mail)
        return True
    except Exception:
        return False