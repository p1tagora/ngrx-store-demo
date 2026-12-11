# syntax=docker/dockerfile:1

# ---- Build stage: compile with JDK 21 (Lombok 1.18.30 does not work on newer JDKs) ----
# Runs on the build host's platform: the jar is architecture-independent, so multi-arch builds
# (docker buildx build --platform linux/amd64,linux/arm64) don't emulate it.
FROM --platform=$BUILDPLATFORM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace

# Resolve dependencies first so they are cached until pom.xml changes
COPY pom.xml .
RUN --mount=type=cache,target=/root/.m2 mvn -B -q dependency:go-offline

COPY src ./src
# Tests are expected to run in CI before the image build (mvn test -Dtest='*Test,*IT')
RUN --mount=type=cache,target=/root/.m2 mvn -B -q package -DskipTests \
 && cp target/*.jar app.jar \
 && java -Djarmode=tools -jar app.jar extract --layers --launcher --destination extracted

# ---- Runtime stage: JRE only, non-root ----
FROM eclipse-temurin:21-jre-alpine

RUN addgroup -S -g 10001 app && adduser -S -u 10001 -G app app
WORKDIR /app

# Copy Spring Boot layers from least to most frequently changing for better layer caching
COPY --from=build /workspace/extracted/dependencies/ ./
COPY --from=build /workspace/extracted/spring-boot-loader/ ./
COPY --from=build /workspace/extracted/snapshot-dependencies/ ./
COPY --from=build /workspace/extracted/application/ ./

USER 10001:10001
# Probes: /actuator/health/liveness, /actuator/health/readiness
EXPOSE 8080

# Size the heap from the container memory limit; exit on OOM so Kubernetes restarts the pod
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75.0 -XX:+ExitOnOutOfMemoryError"

ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]
