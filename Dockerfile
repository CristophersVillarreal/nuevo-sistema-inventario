# Backend Spring Boot – imagen para despliegue (Proyecto Final)
# Etapa 1: compila el .jar con Maven (no hace falta Maven instalado en el servidor)
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /build
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B -DskipTests package

# Etapa 2: solo el JRE y el .jar
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /build/target/*.jar app.jar
# Carpeta de fotos de perfil (se monta como volumen para que no se pierda al actualizar)
RUN mkdir -p /app/fotos-perfil
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
