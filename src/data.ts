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
          const parsed = JSON.parse(line) as ScrapedData;
          this.data.push(...parsed.playArray);
        }
      }

      console.log(`Loaded ${this.data.length} images from dataset`);
    } catch (error) {
      throw new Error(`Failed to load data from ${this.jsonlPath}: ${error}`);
    }
  }

  public getAllImages(): TimeGuessrImage[] {
    return [...this.data].filter((i) => typeof i == "object");
  }

  public getRandomImages(count: number): TimeGuessrImage[] {
    const shuffled = [...this.data].sort(() => Math.random() - 0.5);
    const sliced = shuffled.slice(0, Math.min(count, shuffled.length));
    console.log(sliced);
    return sliced.filter((i) => typeof i == "object");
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
}
