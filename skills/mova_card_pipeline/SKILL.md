# MOVA Card Meta Skill v1

## Purpose

Produce a complete AI-ready business profile from public business information, approved media assets and validated contracts.

This file is the canonical pipeline skill stored at:

`skills/mova_card_pipeline/SKILL.md`

The meta skill does not execute business actions itself.

The meta skill orchestrates existing MOVA Card skills into a single contract-bound pipeline.

---

# Canonical Formula

```text
Business
    ↓
Reference Discovery
    ↓
Reference Approval
    ↓
MOVA Card
    ↓
Validation
    ↓
Business-first Page
    ↓
Deployment
    ↓
Evidence
```

---

# Input

Minimum:

```text
Business name
Category
Country
City
```

Optional:

```text
Address
Known website
Known social links
Known booking link
```

---

# Pipeline

## Step 1

Reference Link Discovery

Skill:

```text
skills/reference_link_discovery/SKILL.md
```

Output:

```text
reference-links.json
link.md
```

Status:

```text
AUTO
```

---

## Step 2

Reference Review

Human reviews:

```text
booking links
social links
maps links
directories
conflicts
```

Status:

```text
HUMAN_GATE
```

Output:

```text
approved reference set
```

---

## Step 3

Reference Photo Collection

Human prepares classified photos.

Supported roles:

```text
hero
location
interior
atmosphere
process
result
team
detail
review
```

Status:

```text
HUMAN_GATE
```

Output:

```text
references/
```

---

## Step 4

MOVA Card Build

Skill:

```text
skills/mova_card_builder/SKILL.md
```

Input:

```text
approved references
```

Output:

```text
mova-card.json
```

Status:

```text
AUTO
```

---

## Step 5

MOVA Card Validation

Skill:

```text
packages/card-registry
```

Checks:

```text
schema validity
required fields
action definitions
links integrity
```

Output:

```text
PASS
or
FAIL
```

Status:

```text
VERIFY
```

---

## Step 6

Business-first Page Generation

Skill:

```text
skills/business_first_page_generator/SKILL.md
```

Input:

```text
mova-card.json
references/
```

Output:

```text
public/
```

Status:

```text
AUTO
```

---

## Step 7

Page Validation

Checks:

```text
hero exists
required files exist
JSON-LD valid
OpenAPI valid
page generated
```

Status:

```text
VERIFY
```

Output:

```text
PASS
or
FAIL
```

---

## Step 8

Cloudflare Deployment

Skill:

```text
skills/cloudflare_deploy/SKILL.md
```

Input:

```text
public/
```

Output:

```text
public URL
```

Status:

```text
AUTO
```

---

## Step 9

Evidence Recording

Record:

```text
business id
commit hash
deployment URL
generation timestamp
validation results
```

Output:

```text
evidence record
```

Status:

```text
AUTO
```

---

# PASS Conditions

Pipeline is successful only if:

```text
reference-links.json exists
mova-card.json exists
schema validation PASS
page generation PASS
deployment PASS
evidence recorded
```

---

# NO-GO Conditions

Stop pipeline if:

```text
no business identity
no hero photo
schema FAIL
page generation FAIL
deployment FAIL
```

---

# Human Responsibilities

Human is responsible for:

```text
approving discovered links
supplying photos
assigning photo roles
approving final business representation
```

---

# Automation Responsibilities

Automation is responsible for:

```text
discovery
card generation
validation
page generation
deployment
evidence collection
```

---

# Canonical Rule

```text
Human provides meaning.

MOVA provides structure.

Skills provide execution.

Evidence proves completion.
```

---

# Machine-readable manifest

See:

`skills/mova_card_pipeline/pipeline.json`
