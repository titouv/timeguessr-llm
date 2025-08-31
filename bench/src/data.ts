import { readFileSync } from "fs";
import { resolve } from "path";
import type { ScrapedData, TimeGuessrImage } from "./types.js";

export class DataLoader {
  private data: TimeGuessrImage[] = [];

  constructor(private jsonlPath: string) {
    this.loadData();
  }

  private loadData(): void {
    try {
      const content = readFileSync(resolve(this.jsonlPath), "utf-8");
      const lines = content.trim().split("\n");

      for (const line of lines) {
        if (line.trim()) {
          const parsed = JSON.parse(line) as ScrapedData["playArray"][number];
          this.data.push(parsed);
        }
      }

      const validImages = this.data.filter(this.isValidTimeGuessrImage);
      const invalidCount = this.data.length - validImages.length;

      console.log(`Loaded ${this.data.length} images from dataset`);
      if (invalidCount > 0) {
        console.log(
          `⚠️  Found ${invalidCount} invalid items that will be filtered out`
        );

        // Log some examples of invalid items for debugging
        const invalidItems = this.data.filter(
          (item) => !this.isValidTimeGuessrImage(item)
        );
        console.log(`Example invalid items:`, invalidItems.slice(0, 3));
      }
    } catch (error) {
      throw new Error(`Failed to load data from ${this.jsonlPath}: ${error}`);
    }
  }

  public getAllImages(): TimeGuessrImage[] {
    return [...this.data].filter(this.isValidTimeGuessrImage);
  }

  public getRandomImages(count: number): TimeGuessrImage[] {
    // Filter valid images first, then shuffle
    const validImages = this.data.filter(this.isValidTimeGuessrImage);
    const shuffled = [...validImages].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, Math.min(count, shuffled.length));

    console.log(
      `Selected ${selected.length} valid images out of ${count} requested`
    );
    return selected;
  }

  public getRandomImagesDeterministic(
    count: number,
    seed: string | number
  ): TimeGuessrImage[] {
    const validImages = this.data.filter(this.isValidTimeGuessrImage);
    const rng = this.createSeededRng(seed);
    const shuffled = this.shuffleDeterministic(validImages, rng);
    const selected = shuffled.slice(0, Math.min(count, shuffled.length));
    console.log(
      `Selected ${selected.length} valid images deterministically out of ${count} requested (seed=${seed})`
    );
    return selected;
  }

  public getImagesByUrls(urls: string[]): TimeGuessrImage[] {
    const urlSet = new Set(urls);
    const images = this.data.filter(
      (img) => this.isValidTimeGuessrImage(img) && urlSet.has(img.URL)
    );
    if (images.length !== urlSet.size) {
      const missing = urls.filter(
        (u) => !images.find((img) => img.URL === u)
      );
      if (missing.length > 0) {
        console.warn(
          `Warning: ${missing.length} URLs from the provided list were not found in the dataset.`
        );
      }
    }
    return images;
  }

  private createSeededRng(seed: string | number) {
    let s = 0;
    if (typeof seed === "number") {
      s = seed >>> 0;
    } else {
      // djb2 hash for string seed -> 32-bit
      let h = 5381;
      for (let i = 0; i < seed.length; i++) {
        h = (h * 33) ^ seed.charCodeAt(i);
      }
      s = h >>> 0;
    }
    // mulberry32 PRNG
    return function mulberry32() {
      let t = (s += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  private shuffleDeterministic<T>(arr: T[], rng: () => number): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j]!, a[i]!];
    }
    return a;
  }

  public getImagesByYear(
    startYear: number,
    endYear: number
  ): TimeGuessrImage[] {
    return this.data.filter((img) => {
      const year = parseInt(img.Year);
      return year >= startYear && year <= endYear;
    });
  }

  public getImagesByCountry(country: string): TimeGuessrImage[] {
    return this.data.filter(
      (img) =>
        img.Country && img.Country.toLowerCase() === country.toLowerCase()
    );
  }

  public getStats() {
    const years = this.data
      .map((img) => parseInt(img.Year))
      .filter((year) => !isNaN(year));
    const countries = [
      ...new Set(this.data.map((img) => img.Country).filter((c) => c)),
    ];

    return {
      totalImages: this.data.length,
      yearRange: {
        min: years.length > 0 ? Math.min(...years) : 0,
        max: years.length > 0 ? Math.max(...years) : 0,
      },
      countries: countries.sort(),
      countryCount: countries.length,
    };
  }

  private isValidTimeGuessrImage = (item: any): item is TimeGuessrImage => {
    return (
      typeof item === "object" &&
      item !== null &&
      typeof item.URL === "string" &&
      typeof item.Year === "string" &&
      typeof item.Location === "object" &&
      item.Location !== null &&
      typeof item.Location.lat === "number" &&
      typeof item.Location.lng === "number" &&
      typeof item.Description === "string" &&
      typeof item.Country === "string"
    );
  };
}
