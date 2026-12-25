# syntax=docker/dockerfile:1
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY helper/helper.csproj helper/helper.csproj
RUN dotnet restore helper/helper.csproj
COPY helper/ helper/
RUN dotnet publish helper/helper.csproj -c Release -o /out --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --chown=app:app index.html workshop.js today.js villagers.js people.js folk.js people-data.js gear-data.js farm-data.js crop-data.js fishing.js fish-data.js scenery-data.js mines.js hall.js hall-data.js tavern.js tavern-data.js ./
COPY --chown=app:app --from=build /out ./helper
ENV ASPNETCORE_URLS=http://0.0.0.0:8080
EXPOSE 8080
USER app
WORKDIR /app/helper
ENTRYPOINT ["dotnet", "helper.dll"]
