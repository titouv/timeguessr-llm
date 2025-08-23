# TimeGuessr AI Benchmark

A comprehensive benchmark tool for testing LLM vision capabilities on historical TimeGuessr images. This tool evaluates how well different AI models can predict the year and location of historical photographs.

## Features

🎯 **Multi-Model Testing**: Compare multiple LLMs simultaneously (GPT-4 Vision, Claude 3 Sonnet, etc.)
⚡ **Parallel Processing**: Run models in parallel for faster benchmarking
📊 **Live CLI Interface**: Real-time progress updates with beautiful terminal UI
🏆 **Comprehensive Scoring**: Uses official TimeGuessr scoring algorithm (max 10,000 points)
📈 **Detailed Analytics**: Aggregate statistics, averages, and model comparison
💾 **Export Results**: Save detailed results to JSON for further analysis

## Installation

```bash
cd timeguessr-llm
bun install
```

## Setup

### API Keys

Set your API keys as environment variables:

```bash
export OPENAI_API_KEY="your-openai-api-key"
export ANTHROPIC_API_KEY="your-anthropic-api-key"
```

### Data

Ensure the scraped data is available at `../timeguessr-scraper/raw.jsonl` or provide a custom path.

## Usage

### Quick Start

Run a benchmark with default settings (10 images, both GPT-4V and Claude 3):

```bash
bun run benchmark run
```

### Custom Benchmark

```bash
bun run benchmark run \
  --max-images 50 \
  --models gpt4v,claude3 \
  --concurrency 3 \
  --output results.json \
  --skip-errors \
  --seed 42
```

### Dataset Statistics

View information about the dataset:

```bash
bun run benchmark stats
```

Notes:
- Use `--seed` with `run` for deterministic image selection when sampling from the dataset.

## CLI Options

### `run` command

- `--data, -d <path>`: Path to raw.jsonl data file (default: `../timeguessr-scraper/raw.jsonl`)
- `--max-images, -m <number>`: Maximum number of images to test (default: 10)
- `--concurrency, -c <number>`: Number of concurrent requests (default: 2)
- `--output, -o <file>`: Output file for results (default: `benchmark-results.json`)
- `--models <models>`: Comma-separated models: `gpt4v,claude3` (default: `gpt4v,claude3`)
- `--skip-errors`: Skip images that cause errors instead of stopping

### `stats` command

- `--data, -d <path>`: Path to raw.jsonl data file

## Scoring System

The benchmark uses the official TimeGuessr scoring algorithm:

### Location Score (max 5,000 points)
- **≤50m**: 5,000 points
- **50m-1km**: 5,000 - (distance × 0.02)
- **1km-5km**: 4,980 - (distance × 0.016)
- **5km-100km**: 4,900 - (distance × 0.004)
- **100km-1000km**: 4,500 - (distance × 0.001)
- **1000km-2000km**: 3,500 - (distance × 0.0005)
- **2000km-3000km**: 2,500 - (distance × 0.00033333)
- **3000km-6000km**: 1,500 - (distance × 0.0002)
- **>6000km**: 12 points

### Year Score (max 5,000 points)
- **Exact year**: 5,000 points
- **1 year off**: 4,950 points
- **2 years off**: 4,800 points
- **3 years off**: 4,600 points
- **4 years off**: 4,300 points
- **5 years off**: 3,900 points
- **6-7 years off**: 3,400 points
- **8-10 years off**: 2,500 points
- **11-15 years off**: 2,000 points
- **16-20 years off**: 1,000 points
- **>20 years off**: 0 points

### Total Score
Location Score + Year Score (max 10,000 points per image)

## Models Supported

- **GPT-4 Vision** (`gpt4v`): OpenAI's multimodal model
- **Claude 3 Sonnet** (`claude3`): Anthropic's vision-capable model

## Output Format

Results are saved as JSON with detailed information:

```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "config": { ... },
  "totalImages": 50,
  "results": [
    {
      "imageUrl": "https://images.timeguessr.com/...",
      "actualYear": 1989,
      "actualLocation": { "lat": 52.5155, "lng": 13.3773 },
      "actualCountry": "Germany",
      "description": "East German border guards...",
      "predictions": {
        "GPT-4 Vision": {
          "year": 1985,
          "location": { "lat": 52.5200, "lng": 13.4050 },
          "confidence": 0.8,
          "reasoning": "Based on the clothing styles..."
        }
      },
      "scores": {
        "GPT-4 Vision": {
          "yearScore": 3900,
          "locationScore": 4850,
          "totalScore": 8750,
          "yearDiff": 4,
          "distanceKm": 2.1
        }
      }
    }
  ],
  "summary": {
    "GPT-4 Vision": {
      "averageScore": 6543.2,
      "medianScore": 6800,
      "averageYearDiff": 8.3,
      "averageDistance": 234.5,
      "perfectYears": 3,
      "perfectLocations": 1,
      "totalResults": 50
    }
  }
}
```

## Development

### Project Structure

```
src/
├── types.ts          # TypeScript interfaces
├── data.ts           # Data loading and processing
├── scoring.ts        # TimeGuessr scoring algorithm
├── prompts.ts        # LLM prompts and prompt engineering
├── llm.ts           # LLM providers and prediction logic
├── cli.tsx          # React-based CLI interface
└── benchmark.ts     # Main benchmark runner
```

### Adding New Models

1. Add model configuration to `DEFAULT_MODELS` in `index.ts`
2. Add provider support in `llm.ts` if needed
3. Update the model selection parser

## Performance Tips

- Start with small batches (`--max-images 5`) to test setup
- Adjust `--concurrency` based on API rate limits
- Use `--skip-errors` for unattended runs
- Monitor API usage and costs

## Troubleshooting

### Common Issues

1. **API Key Error**: Ensure environment variables are set correctly
2. **Rate Limiting**: Reduce `--concurrency` parameter
3. **Memory Usage**: Large datasets may require adjusting system limits
4. **Network Errors**: Use `--skip-errors` to continue on failures

### Debug Mode

Set environment variable for verbose logging:
```bash
DEBUG=true bun run benchmark run
```

## License

MIT License - see LICENSE file for details.
