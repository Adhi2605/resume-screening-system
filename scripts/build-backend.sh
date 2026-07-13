#!/usr/bin/env bash
# Builds the Spring Boot backend into an executable JAR (backend/target/*.jar)
set -euo pipefail
cd "$(dirname "$0")/../backend"
mvn -B clean package -DskipTests
echo "Backend build complete: $(ls target/*.jar)"
