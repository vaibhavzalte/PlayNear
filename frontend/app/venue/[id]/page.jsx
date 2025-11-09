"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "../../../lib/api";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";

export default function VenueDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [venue, setVenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    const fetchVenue = async () => {
      try {
        const { data } = await api.get(`/api/venue/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setVenue(data);
        setLoading(false);
      } catch (err) {
        setError("Failed to load venue details");
        setLoading(false);
      }
    };

    fetchVenue();
  }, [id, router]);

  if (loading)
    return (
      <div className="p-6">
        <Skeleton className="h-64 w-full rounded-xl mb-6" />
        <div className="space-y-4">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );

  if (error)
    return (
      <div className="p-6 text-center text-red-600 font-semibold">{error}</div>
    );

  if (!venue) return null;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="flex items-center mb-4"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>

      <Card className="overflow-hidden shadow-md border">
        {venue.photos && venue.photos.length > 0 ? (
          <img
            src={venue.photos[0]}
            alt={venue.name}
            className="w-full h-64 object-cover"
          />
        ) : (
          <div className="w-full h-64 bg-gray-100 flex items-center justify-center text-gray-400">
            No Image Available
          </div>
        )}

        <CardHeader>
          <CardTitle className="text-2xl">{venue.name}</CardTitle>
          <CardDescription>{venue.address}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-gray-600">
              <strong>Sport:</strong> {venue.sport}
            </p>
            <Badge variant="secondary">
              ₹{venue.pricePerHour}/hour
            </Badge>
          </div>

          {venue.amenities && (
            <div>
              <h3 className="font-semibold mb-2">Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {venue.amenities.split(",").map((a, i) => (
                  <Badge key={i} variant="outline">
                    {a.trim()}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {venue.latitude && venue.longitude && (
            <div className="mt-4">
              <h3 className="font-semibold mb-2">Location</h3>
              <iframe
                width="100%"
                height="250"
                className="rounded-lg"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                src={`https://www.google.com/maps?q=${venue.latitude},${venue.longitude}&hl=es;z=14&output=embed`}
              ></iframe>
            </div>
          )}

          <Button className="w-full mt-4">Book Now</Button>
        </CardContent>
      </Card>
    </div>
  );
}
