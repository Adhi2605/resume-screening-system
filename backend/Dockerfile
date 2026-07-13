# ---------- Build stage ----------
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

# Cache dependencies first
COPY pom.xml .
RUN mvn -B dependency:go-offline

COPY src ./src
RUN mvn -B clean package -DskipTests

# ---------- Runtime stage ----------
FROM eclipse-temurin:17-jre-jammy
WORKDIR /app

# Non-root user for security
RUN groupadd -r ats && useradd -r -g ats ats

COPY --from=build /app/target/*.jar app.jar

# Persistent storage for uploaded resumes / generated reports (mount a volume here in production)
RUN mkdir -p /app/uploads/resumes /app/uploads/reports && chown -R ats:ats /app

USER ats
EXPOSE 8080

ENV JAVA_OPTS=""
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
