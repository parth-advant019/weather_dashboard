"use client";
import Image from "next/image";
import DailyChart from "../charts/DailyChart";
import HourlyChart from "../charts/HourlyChart";
import WeatherCard from "./WeatherCard";
import { useQuery } from "@tanstack/react-query";
import SearchBar from "./SearchBar";
import { useState } from "react";
import { getWeatherImage } from "@/lib/weatherImage";
import { useSearchParams } from "next/navigation";
import { getLocation, addFavourite } from "@/lib/utils";

export default function Dashboard() {
  const searchParams = useSearchParams();

  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");
  const name = searchParams.get("name");

  const searchData =
    lat && lon ? { lat: Number(lat), lon: Number(lon), name } : null;

  const cityName = searchData?.name || "Current Location Weather";

  const { data: coords, isLoading: locLoading } = useQuery({
    queryKey: ["location"],
    queryFn: getLocation,
  });

  const finalCoords = searchData || coords;

  const { data, isLoading, error } = useQuery({
    queryKey: ["weather", finalCoords],
    queryFn: async () => {
      const res = await fetch(
        `/api/weather?lat=${finalCoords.lat}&lon=${finalCoords.lon}`,
      );

      return res.json();
    },
    enabled: !!finalCoords, // only run when coord available
  });

  if (locLoading) return <p>Getting location...</p>;
  if (isLoading) return <p>Loading weather...</p>;
  if (error) return <p>Error loading weather</p>;

  const weather = data?.current_weather;

  console.log("Current Weather:", data?.current_weather);
  console.log("\nHourly data:\n", data?.hourly);
  console.log("\nDaily data:\n", data?.daily);

  const hourlyData =
    data?.hourly?.time.slice(0, 24).map((t, i) => ({
      time: t.split("T")[1],
      temp: data.hourly.temperature_2m[i],
    })) || [];

  const dailyData =
    data?.daily?.time.map((d, i) => ({
      day: d,
      temp: data.daily.temperature_2m_max[i],
      code: data.daily.weathercode?.[i],
    })) || [];

  const humidity = data?.hourly?.relativehumidity_2m?.[0];
  const pressure = data?.hourly?.pressure_msl?.[0];

  const weatherImage = getWeatherImage(weather?.weathercode);

  return (
    <div className="w-full p-4 space-y-10">
      <SearchBar />
      <div className="w-full h-50 rounded-xl overflow-hidden shadow-md">
        <Image
          src={weatherImage}
          alt="weather"
          width={1000}
          height={200}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex flex-row px-1 gap-2">
        <h2 className="text-xl font-semibold">📍 {cityName}</h2>
        <button
          onClick={() => addFavourite(searchData)}
          className="px-3 py-1 bg-blue-500 text-white rounded"
        >
          add Favourite
        </button>
      </div>

      {weather && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <WeatherCard
            title="Temperature"
            value={weather.temperature}
            unit="°C"
          />
          <WeatherCard
            title="Wind Speed"
            value={weather.windspeed}
            unit="km/h"
          />
          <WeatherCard title="Humidity" value={humidity} unit="%" />
          <WeatherCard title="Pressure" value={pressure} unit="hPa" />
        </div>
      )}

      <DailyChart data={dailyData} />
      <HourlyChart data={hourlyData} />
    </div>
  );
}
