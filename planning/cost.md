# Beta monthly cost envelope

Planning scenario in USD, US East (N. Virginia), one environment, no promotional credits. Each active explorer makes 12 visits a month, loads 400 tiles, runs 24 Core nearby/text queries and stores 12 place results. Use the Stored price for persisted provider records. Actual billable tiers depend on requested fields. Recalculate from instrumented calls before beta. [AWS regional Location price list](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonLocationService/current/us-east-1/index.json)

| Per active user per month | Quantity × unit rate | USD |
|---|---|---:|
| Tiles | 400 × 0.00004 | .016 |
| Temporary place requests | 24 × .0005 | .012 |
| Stored places | 12 × .004 | .048 |
| HTTP requests | 200 × $1/million | .0002 |
| Lambda requests and compute | 240 × $.20/million + 240 × .25 GB × .10 s × $.000016667 | .000148 |
| DynamoDB reads and writes | 1,000 RRU × $.125/million + 200 WRU × $.625/million | .00025 |
| Accumulated database | .001 GB × $.25/GB-month | .00025 |
| Internet transfer allowance | .01 GB × $.09/GB | .0009 |
| Monitoring ingestion | .001 GB × $.50/GB | .0005 |
| Cognito Lite | Direct sign-in within eligible 10,000 MAU allowance; exclude SMS flows | 0 |
| Media | Disabled for P0 | 0 |

Allow $5/month per environment for alarms, short retained logs and small ancillary usage. EU, federated identity, backups, email delivery, expanded observability, support and taxes can change the invoice. Budget transfer gross before allowances. Price media separately for P1: 2 MB retained/user × $.023/GB-month plus one PUT and ten GETs ≈ $.000055/user-month before processing or downloads. Apple membership amortizes $99/year to $8.25/month. [HTTP API](https://aws.amazon.com/api-gateway/pricing/) · [Lambda](https://aws.amazon.com/lambda/pricing/) · [DynamoDB](https://aws.amazon.com/dynamodb/pricing/on-demand/) · [Cognito](https://aws.amazon.com/cognito/pricing/) · [CloudWatch](https://aws.amazon.com/cloudwatch/pricing/) · [S3](https://aws.amazon.com/s3/pricing/) · [Apple enrollment](https://developer.apple.com/help/account/membership/program-enrollment/)

| MAU | Maps + places | AWS total incl. $5 allowance | With Apple |
|---:|---:|---:|---:|
| 25 | $1.90 | $6.96 | $15.21 |
| 100 | $7.60 | $12.82 | $21.07 |
| 1,000 | $76 | $83.25 | $91.50 |
| 10,000 | $760 | $787.48 | $795.73 |

Twelve extra stored lookups per user add $480/month at 10,000 MAU. Measure search abandonment, retries and tiles per pan first. Create separate dev and beta budgets with 50%, 80% and forecast thresholds and cap search bursts. Budget alerts alone do not cap spending.
