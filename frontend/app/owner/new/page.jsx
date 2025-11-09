"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "../../../lib/api";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

export default function NewVenuePage() {
  const [form, setForm] = useState({
    name: "",
    sport: "",
    latitude: "",
    longitude: "",
    address: "",
    pricePerHour: "",
    amenities: "",
    photos: "",
  });

  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const router = useRouter();

  // Fetch address suggestions from Nominatim API
  const fetchSuggestions = async (query) => {
    if (query.length < 3) return setSuggestions([]);

    setLoadingSuggestions(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query
        )}`
      );
      const data = await res.json();
      setSuggestions(data);
    } catch (err) {
      console.error("Error fetching suggestions:", err);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handleAddressChange = (e) => {
    const address = e.target.value;
    setForm({ ...form, address });
    fetchSuggestions(address);
  };

  const handleSelectSuggestion = (s) => {
    setForm({
      ...form,
      address: s.display_name,
      latitude: s.lat,
      longitude: s.lon,
    });
    setSuggestions([]);
  };

  const useMyLocation = () => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        setForm((f) => ({
          ...f,
          latitude: lat.toString(),
          longitude: lon.toString(),
        }));

        // Reverse geocode to get address from lat/lon
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
          );
          const data = await res.json();
          if (data.display_name) {
            setForm((f) => ({ ...f, address: data.display_name }));
          }
        } catch {
          toast.error("Failed to fetch address");
        }
      },
      (err) => toast.error("Unable to access location")
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    // const role = localStorage.getItem("role");
    // if (role !== "OWNER") {
    //   toast.error("Only owners can add venues");
    //   return;
    // }

    try {
      await api.post("/api/venue/create", {
        ...form,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        pricePerHour: parseInt(form.pricePerHour || "0", 10),
      });
      toast.success("Venue added successfully");
      router.push("/");
    } catch (error) {
      toast.error("Failed to add venue");
      console.error("Error adding venue:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center py-10 px-4">
      <Card className="w-full max-w-xl shadow-lg border border-gray-200">
        <CardHeader>
          <CardTitle className="text-3xl font-semibold text-center text-blue-700">
            List Your Venue
          </CardTitle>
          <CardDescription className="text-center text-gray-500">
            Add details about your venue to make it visible to players and organizers.
          </CardDescription>
        </CardHeader>

        <Separator className="my-2" />

        <CardContent>
          <form onSubmit={submit} className="space-y-4 relative">
            {/* Venue Name */}
            <div className="space-y-1">
              <Label htmlFor="name">Venue Name</Label>
              <Input
                id="name"
                placeholder="Venue Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            {/* Sport Type */}
            <div className="space-y-1">
              <Label htmlFor="sport">Sport Type</Label>
              <Input
                id="sport"
                placeholder="e.g. Cricket, Football"
                value={form.sport}
                onChange={(e) => setForm({ ...form, sport: e.target.value })}
              />
            </div>

            {/* Address with suggestions */}
            <div className="space-y-1 relative">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                placeholder="Enter or search address"
                value={form.address}
                onChange={handleAddressChange}
              />
              {loadingSuggestions && (
                <div className="absolute bg-white border border-gray-200 shadow-sm rounded-md mt-1 p-2 text-sm text-gray-500">
                  Searching...
                </div>
              )}
              {suggestions.length > 0 && (
                <ul className="absolute bg-white border border-gray-200 shadow-md rounded-md mt-1 w-full max-h-48 overflow-auto z-10">
                  {suggestions.map((s, i) => (
                    <li
                      key={i}
                      onClick={() => handleSelectSuggestion(s)}
                      className="px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm text-gray-700"
                    >
                      {s.display_name}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Latitude & Longitude (Read-only) */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="latitude">Latitude</Label>
                <Input id="latitude" value={form.latitude} readOnly />
              </div>
              <div className="space-y-1">
                <Label htmlFor="longitude">Longitude</Label>
                <Input id="longitude" value={form.longitude} readOnly />
              </div>
            </div>

            {/* Price */}
            <div className="space-y-1">
              <Label htmlFor="pricePerHour">Price Per Hour (₹)</Label>
              <Input
                id="pricePerHour"
                type="number"
                value={form.pricePerHour}
                onChange={(e) =>
                  setForm({ ...form, pricePerHour: e.target.value })
                }
              />
            </div>

            {/* Amenities */}
            <div className="space-y-1">
              <Label htmlFor="amenities">Amenities (comma-separated)</Label>
              <Input
                id="amenities"
                value={form.amenities}
                onChange={(e) =>
                  setForm({ ...form, amenities: e.target.value })
                }
              />
            </div>

            {/* Photos */}
            <div className="space-y-1">
              <Label htmlFor="photos">Photo URLs (comma-separated)</Label>
              <Input
                id="photos"
                value={form.photos}
                onChange={(e) =>
                  setForm({ ...form, photos: e.target.value })
                }
              />
            </div>

            {/* Buttons */}
            <Button
              type="button"
              onClick={useMyLocation}
              variant="outline"
              className="w-full mt-3"
            >
              Use My Current Location
            </Button>

            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              Publish Venue
            </Button>
          </form>
        </CardContent>

        <CardFooter className="text-center text-gray-400 text-sm">
          Ensure your details are accurate before publishing.
        </CardFooter>
      </Card>
    </div>
  );
}
