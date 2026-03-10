FROM eclipse-temurin:11-jre-alpine

WORKDIR /app

COPY target/crudlogin-1.0-SNAPSHOT.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
