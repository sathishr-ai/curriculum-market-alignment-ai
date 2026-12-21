# System Workflow & Pipeline Architecture

## Workflow Architecture

```mermaid
flowchart TD
    subgraph Faculty Flow
        A1[Faculty logs in] --> A2[Upload Syllabus PDF/DOCX]
        A2 --> A3[NLP Text & Section Extraction]
        A3 --> A4[Skill Entity Normalization]
        A4 --> A5[Select Target Job Role & Market]
        A5 --> A6[Trigger Alignment Engine]
        A6 --> A7[Inspect Alignment Score & Gap Matrix]
        A7 --> A8[Review Market Postings Evidence]
        A8 --> A9[Submit Curriculum Feedback Accept/Modify]
        A9 --> A10[Download PDF/Excel Audit Reports]
    end

    subgraph HOD Flow
        B1[HOD logs in] --> B2[Department Dashboard Overview]
        B2 --> B3[Review Faculty Course Evaluations]
        B3 --> B4[Run Cross-Course Comparative Benchmarks]
        B4 --> B5[Identify Systemic Gaps Across Department]
        B5 --> B6[Export Accreditation Compliance Reports]
    end

    subgraph Admin Flow
        C1[Admin logs in] --> C2[System Telemetry & Health]
        C2 --> C3[Manage Academic Users & Roles]
        C3 --> C4[Ingest Adzuna Postings or Upload Datasets]
        C4 --> C5[Update Canonical Skill Taxonomy & Aliases]
        C5 --> C6[Audit Security Trails & System Logs]
    end

    subgraph NLP & Matching Engine
        D1[Raw Text] --> D2[Sentence Boundary & Section Parsing]
        D2 --> D3[Taxonomy Regex + Synonym Matching]
        D3 --> D4[Semantic SBERT / TF-IDF Vector Embedding]
        D4 --> D5[Cosine Similarity Matrix]
        D5 --> D6[Demand vs Coverage Gap Scoring]
        D6 --> D7[Actionable Module Recommendations Engine]
        D7 --> D8[Optional LLM Enrichment Layer]
    end

    A6 -.-> D1
    D7 -.-> A7
```

---

## Detailed Step-by-Step Processing

### 1. Document Ingestion & Parsing
1. User uploads a `.pdf`, `.docx`, or `.txt` syllabus.
2. File handlers perform MIME type and size validation (max 10MB).
3. `pdfplumber` extracts structured page text; `python-docx` parses document XML paragraphs and tables.
4. Text is cleaned and split into course modules/sections.

### 2. Skill Extraction & Normalization
1. Text is matched against the database taxonomy of 110+ canonical skills and their synonyms using word boundary regular expressions.
2. Mentions are aggregated and deduplicated per syllabus section.

### 3. Job Market Retrieval
1. Jobs matching the requested job title and location filter are retrieved from the database.
2. Postings include mandatory and preferred employer requirements.
3. If fresh external data is requested, Adzuna API is queried (with graceful fallback to offline pre-seeded jobs).

### 4. Semantic Matching & Alignment Scoring
1. **Direct Match**: Exact skill overlap between curriculum and job postings.
2. **Semantic Similarity**: SBERT (`all-MiniLM-L6-v2`) embeddings compute cosine similarity with a pure-Python TF-IDF fallback when offline or in constrained environments.
3. **Alignment Score Calculation**:
   $$\text{Score} = \left(\frac{\sum_{\text{skills}} \min(\text{coverage}, \text{demand})}{\sum_{\text{skills}} \text{demand}}\right) \times 100$$
4. Skills are categorized into **Covered** ($\ge 80\%$), **Weak Coverage** ($40\% - 79\%$), or **Missing** ($< 40\%$).
5. Priority is assigned based on market demand frequency:
   - Demand $\ge 60\% \rightarrow$ **Critical**
   - Demand $30\% - 59\% \rightarrow$ **Medium**
   - Demand $< 30\% \rightarrow$ **Low**

### 5. Curriculum Recommendations
1. For every critical and missing skill, the recommendation engine generates an actionable module specification (topics, suggested lab projects, recommended hours).
2. If `LLM_API_KEY` is configured, an OpenAI-compatible model enriches learning outcomes and textbook recommendations; otherwise, the deterministic rule-based engine outputs industry-tested course adjustments.
