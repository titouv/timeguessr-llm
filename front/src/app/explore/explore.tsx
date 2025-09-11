"use client";

import { useEffect } from "react";
import fs from "fs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Navigation } from "@/components/navigation";
import { useMemo, useState } from "react";

// Load leaflet CSS like compare page via links export
export const links = () => [
  {
    rel: "stylesheet",
    href: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
  },
];
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ImageRow } from "./page";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Globe, BarChart3, Table as TableIcon } from "lucide-react";

export default function ExplorePage({ images }: { images: ImageRow[] }) {
  const [sortConfig, setSortConfig] = useState<{
    key: "Year" | "Country" | "Description";
    direction: "asc" | "desc";
  } | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Calculate country counts
  const countryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    images.forEach((image) => {
      console.log("image.Country", image.Country);
      counts[image.Country] = (counts[image.Country] || 0) + 1;
    });
    return Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5); // Show top 5 countries
  }, [images]);

  // Calculate year counts for chart
  const yearCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    images.forEach((image) => {
      counts[image.Year] = (counts[image.Year] || 0) + 1;
    });
    return Object.entries(counts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([year, count]) => ({ year, count }));
  }, [images]);

  const sortedImages = useMemo(() => {
    if (!sortConfig) return images;

    return [...images].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });
  }, [images, sortConfig]);

  const requestSort = (key: "Year" | "Country" | "Description") => {
    if (!sortConfig || sortConfig.key !== key) {
      setSortConfig({ key, direction: "asc" });
    } else {
      setSortConfig({
        key,
        direction: sortConfig.direction === "asc" ? "desc" : "asc",
      });
    }
  };

  // Lazy load map libs similar to compare page
  const [mapComponents, setMapComponents] = useState<any>(null);
  const [L, setL] = useState<any>(null);

  useEffect(() => {
    Promise.all([import("react-leaflet"), import("leaflet")]).then(
      ([reactLeaflet, leaflet]) => {
        setMapComponents(reactLeaflet);
        setL(leaflet.default);
        // fix default marker path
        delete (leaflet.default.Icon.Default.prototype as any)._getIconUrl;
        leaflet.default.Icon.Default.mergeOptions({
          iconRetinaUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
          iconUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
          shadowUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
        });
      }
    );
  }, []);

  // Prepare geo points
  const geoPoints = useMemo(
    () =>
      images
        .filter((img) => img.Location?.lat && img.Location?.lng)
        .map((img) => ({
          lat: img.Location.lat,
          lng: img.Location.lng,
          country: img.Country,
          year: img.Year,
          url: img.URL,
        })),
    [images]
  );

  // Compute map center
  const mapCenter = useMemo(() => {
    if (!geoPoints.length) return [20, 0] as [number, number];
    const avgLat =
      geoPoints.reduce((s, p) => s + (p.lat || 0), 0) / geoPoints.length;
    const avgLng =
      geoPoints.reduce((s, p) => s + (p.lng || 0), 0) / geoPoints.length;
    return [avgLat, avgLng] as [number, number];
  }, [geoPoints]);

  return (
    <div className="min-h-screen bg-background">
      <Navigation currentPage="Explore" />

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Badge variant="secondary" className="mb-4">
            Data Exploration
          </Badge>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Explore Dataset
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Interactive exploration of the TimeGuessr dataset with geographic
            and temporal analysis.
          </p>
        </div>

        <div className="space-y-12">
          {/* Geographic Map */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Globe className="h-5 w-5" />
                <span>Geographic Distribution</span>
              </CardTitle>
              <CardDescription>
                Interactive map showing the location of all images in the
                dataset
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-96 w-full rounded-lg overflow-hidden border bg-muted/20">
                {!mapComponents || !L ? (
                  <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                    Loading map...
                  </div>
                ) : (
                  (() => {
                    const { MapContainer, TileLayer, Marker, Popup } =
                      mapComponents;
                    return (
                      <MapContainer
                        center={mapCenter}
                        zoom={2}
                        style={{ height: "100%", width: "100%" }}
                        worldCopyJump
                      >
                        <TileLayer
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        {geoPoints.map((p, idx) => (
                          <Marker
                            key={p.url + idx}
                            position={[p.lat, p.lng] as [number, number]}
                            eventHandlers={{
                              click: () => setSelectedImage(p.url),
                            }}
                          >
                            <Popup>
                              <div className="text-sm space-y-1">
                                <div className="font-semibold">{p.country}</div>
                                <div>Year: {p.year}</div>
                                <div className="text-xs text-gray-600">
                                  {p.lat.toFixed(3)}, {p.lng.toFixed(3)}
                                </div>
                                <button
                                  className="mt-2 underline text-blue-600 text-xs"
                                  onClick={() => setSelectedImage(p.url)}
                                >
                                  View Image
                                </button>
                              </div>
                            </Popup>
                          </Marker>
                        ))}
                      </MapContainer>
                    );
                  })()
                )}
              </div>
            </CardContent>
          </Card>

          {/* Year Distribution Chart */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Number of Images per Year</span>
              </CardTitle>
              <CardDescription>
                Distribution of images across different years in the dataset
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={yearCounts}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Country Statistics Table */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TableIcon className="h-5 w-5" />
                <span>Most Represented Countries</span>
              </CardTitle>
              <CardDescription>
                Top countries by number of images in the dataset
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Country</TableHead>
                    <TableHead className="text-right">Count</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {countryCounts.map(([country, count]) => (
                    <TableRow key={country}>
                      <TableCell className="font-medium">{country}</TableCell>
                      <TableCell className="text-right">{count}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Main Images Table */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TableIcon className="h-5 w-5" />
                <span>All Images</span>
              </CardTitle>
              <CardDescription>
                Complete dataset with sortable columns - click on column headers
                to sort
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead
                      onClick={() => requestSort("Year")}
                      className="cursor-pointer"
                    >
                      Year{" "}
                      {sortConfig?.key === "Year" &&
                        (sortConfig.direction === "asc" ? "↑" : "↓")}
                    </TableHead>
                    <TableHead
                      onClick={() => requestSort("Country")}
                      className="cursor-pointer"
                    >
                      Country{" "}
                      {sortConfig?.key === "Country" &&
                        (sortConfig.direction === "asc" ? "↑" : "↓")}
                    </TableHead>
                    <TableHead
                      onClick={() => requestSort("Description")}
                      className="cursor-pointer"
                    >
                      Description{" "}
                      {sortConfig?.key === "Description" &&
                        (sortConfig.direction === "asc" ? "↑" : "↓")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedImages.map((image) => (
                    <TableRow
                      key={image.URL}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => setSelectedImage(image.URL)}
                    >
                      <TableCell>{image.Year}</TableCell>
                      <TableCell>{image.Country}</TableCell>
                      <TableCell>{image.Description}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-w-4xl w-full h-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedImage}
              alt="Selected image"
              className="w-full h-auto rounded-lg"
            />
            <button
              className="absolute top-4 right-4 bg-black/50 text-white rounded-full p-2 hover:bg-black/75"
              onClick={() => setSelectedImage(null)}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
