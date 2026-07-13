package com.atsapp.resumescreening.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private Jwt jwt = new Jwt();
    private Cors cors = new Cors();
    private FileStorage fileStorage = new FileStorage();
    private Ai ai = new Ai();

    @Getter @Setter
    public static class Jwt {
        private String secret;
        private long expirationMs;
    }

    @Getter @Setter
    public static class Cors {
        private String allowedOrigins;
    }

    @Getter @Setter
    public static class FileStorage {
        private String uploadDir;
        private String reportDir;
    }

    @Getter @Setter
    public static class Ai {
        private String provider;
        private Gemini gemini = new Gemini();
        private OpenAi openai = new OpenAi();

        @Getter @Setter
        public static class Gemini {
            private String apiKey;
            private String model;
            private String endpoint;
        }

        @Getter @Setter
        public static class OpenAi {
            private String apiKey;
            private String model;
            private String endpoint;
        }
    }
}
