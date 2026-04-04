package com.lavish.portfolio.service;
import com.lavish.portfolio.dto.ContactRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.*;

@Slf4j @Service
public class EmailService {

    private static final String RESEND_URL = "https://api.resend.com/emails";
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${resend.api.key}")      private String apiKey;
    @Value("${resend.from.email}")   private String fromEmail;
    @Value("${resend.from.name}")    private String fromName;
    @Value("${contact.recipient.email}") private String recipientEmail;

    public void sendContactEmail(ContactRequest req) {
        if ("RESEND_KEY_NOT_SET".equals(apiKey)) {
            log.warn("RESEND_API_KEY not set — logging contact instead of emailing");
            log.info("CONTACT | from={} <{}> | subject={} | msg={}",
                    req.getName(), req.getEmail(), req.getSubject(), req.getMessage());
            return; // succeed silently in local dev
        }
        try {
            sendOwnerNotification(req);
            sendVisitorConfirmation(req);
        } catch (Exception e) {
            log.error("Resend API error: {}", e.getMessage());
            // Don't rethrow — contact form still shows success to user
        }
    }

    private void sendOwnerNotification(ContactRequest req) {
        String subject = "[Portfolio] " + req.getName()
                + (req.getSubject() != null && !req.getSubject().isBlank()
                   ? " — " + req.getSubject() : "");
        post(recipientEmail, subject, ownerHtml(req), req.getEmail());
    }

    private void sendVisitorConfirmation(ContactRequest req) {
        post(req.getEmail(), "Got your message! — Lavish Gupta", confirmHtml(req.getName()), null);
    }

    private void post(String to, String subject, String html, String replyTo) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(apiKey);
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("from", fromName + " <" + fromEmail + ">");
        body.put("to", List.of(to));
        body.put("subject", subject);
        body.put("html", html);
        if (replyTo != null) body.put("reply_to", replyTo);

        ResponseEntity<String> resp = restTemplate.exchange(
                RESEND_URL, HttpMethod.POST, new HttpEntity<>(body, headers), String.class);
        log.info("Resend → {} : {}", to, resp.getStatusCode());
    }

    private String ownerHtml(ContactRequest r) {
        return "<body style='background:#050a06;color:#e8f5e8;font-family:monospace;padding:32px'>"
             + "<h2 style='color:#00ff41'>// New Portfolio Contact</h2>"
             + "<p><b>From:</b> " + esc(r.getName()) + " &lt;" + esc(r.getEmail()) + "&gt;</p>"
             + "<p><b>Subject:</b> " + esc(r.getSubject()) + "</p>"
             + "<div style='padding:16px;background:#0a0f0b;border-left:3px solid #00ff41;margin-top:12px'>"
             + esc(r.getMessage()).replace("\n","<br/>") + "</div></body>";
    }

    private String confirmHtml(String name) {
        return "<body style='background:#050a06;color:#e8f5e8;font-family:monospace;padding:32px'>"
             + "<h2 style='color:#00ff41'>// Message Received</h2>"
             + "<p>Hey " + esc(name) + ", got your message! I'll reply within 24 hours.</p>"
             + "<p>— <b>Lavish Gupta</b>, Backend Engineer @ ION Trading</p></body>";
    }

    private String esc(String s) {
        if (s == null) return "";
        return s.replace("&","&amp;").replace("<","&lt;").replace(">","&gt;");
    }
}
