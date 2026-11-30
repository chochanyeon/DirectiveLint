FROM maven:3.9-eclipse-temurin-17 AS dependencies
WORKDIR /build
COPY pom.xml .
RUN mvn -B org.apache.maven.plugins:maven-dependency-plugin:3.8.1:copy-dependencies -DincludeScope=runtime -DoutputDirectory=/opt/corenlp

FROM eclipse-temurin:17-jre
WORKDIR /opt/corenlp
COPY --from=dependencies /opt/corenlp/ ./
EXPOSE 9000
CMD ["java", "-Xmx4g", "-cp", "*", "edu.stanford.nlp.pipeline.StanfordCoreNLPServer", "-port", "9000", "-timeout", "60000", "-quiet", "true"]
