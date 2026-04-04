package com.lavish.portfolio.filter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.util.Arrays;
import java.util.List;

@Slf4j @Service
public class BadWordFilter {

    @Value("${badwords.list:spam,scam,xxx,casino,viagra,bitcoin,crypto}")
    private String badwordsConfig;

    public boolean containsBadWord(String text) {
        if (text == null || text.isBlank()) return false;
        String lower = text.toLowerCase();
        List<String> words = Arrays.asList(badwordsConfig.split(","));
        return words.stream().map(String::trim).anyMatch(lower::contains);
    }

    public String getRejectionMessage() {
        return "Your message contains content that isn't allowed. Please revise and try again.";
    }
}
