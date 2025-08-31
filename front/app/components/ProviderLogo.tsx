import React from "react";

interface ProviderLogoProps {
  providerId: string;
  className?: string;
  size?: number;
}

export function ProviderLogo({
  providerId,
  className = "",
  size = 64,
}: ProviderLogoProps) {
  if (providerId == "meta-llama") {
    providerId = "meta";
  }
  if (providerId == "mistralai") {
    providerId = "mistral";
  }

  const logoUrl = `https://unpkg.com/@lobehub/icons-static-svg@latest/icons/${providerId}.svg`;

  return (
    <img
      height={size}
      src={logoUrl}
      alt={`${providerId} logo`}
      className={className}
      onError={(e) => {
        // Hide the image if it fails to load
        (e.target as HTMLImageElement).style.display = "none";
      }}
    />
  );
}
