"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import WeatherCard from "./WeatherCard";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getWeatherIcon } from "@/lib/weatherIcon";

const CustomDot = (props) => {
  const { cx, cy, payload } = props;
  const icon = getWeatherIcon(payload.code);

  return <image href={icon} x={cx - 12} y={cy - 25} width={24} height={24} />;
};

const getLocation = () => {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      (err) => reject(err),
    );
  });
};

export default function Dashboard() {
  const { data: coords, isLoading: locLoading } = useQuery({
    queryKey: ["location"],
    queryFn: getLocation,
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ["weather", coords],
    queryFn: async () => {
      const res = await fetch(
        `/api/weather?lat=${coords.lat}&lon=${coords.lon}`,
      );

      return res.json();
    },
    enabled: !!coords, // only run when coord available
  });

  if (isLoading) return <p>Loading weather...</p>;
  if (error) return <p>Error loading weather</p>;
  if (locLoading) return <p>Getting location...</p>;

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

  return (
    <div className="w-full p-4 space-y-10">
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

      <div className="w-full h-100 p-4 bg-white rounded-xl shadow-md">
        <h2 className="text-xl font-semibold mb-4">7 Day Forecast</h2>

        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={dailyData}>
            <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" />
            <XAxis dataKey="day" stroke="#374151" />
            <YAxis stroke="#374151" />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="temp"
              stroke="#3b82f6"
              dot={<CustomDot />}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="w-full h-100 p-4 bg-white rounded-xl shadow-md">
        <h2 className="text-xl font-semibold mb-4">Next 24 Hours</h2>

        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={hourlyData}>
            <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" />
            <XAxis dataKey="time" stroke="#374151" />
            <YAxis stroke="#374151" />
            <Tooltip />
            <Line type="monotone" dataKey="temp" stroke="#10b981" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
