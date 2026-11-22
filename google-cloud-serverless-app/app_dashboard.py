import os
import streamlit as st
import pandas as pd
from google.cloud import bigquery

# Page Configuration
st.set_page_config(
    page_title="Document Pipeline Analytics",
    page_icon="📄",
    layout="wide"
)

PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT")
if not PROJECT_ID:
    st.error("GOOGLE_CLOUD_PROJECT is required")
    st.stop()
DATASET_ID = "document_pipeline"
TABLE_ID = "document_metadata"

st.title("📄 Serverless Document Processing Dashboard")
st.caption(f"Connected to BigQuery: `{PROJECT_ID}.{DATASET_ID}.{TABLE_ID}`")

@st.cache_data(ttl=15)
def load_data():
    """Fetches document metadata from BigQuery."""
    try:
        client = bigquery.Client(project=PROJECT_ID)
        query = f"""
        SELECT 
            filename,
            upload_timestamp,
            processed_at,
            word_count,
            tags,
            extracted_summary,
            bucket
        FROM `{PROJECT_ID}.{DATASET_ID}.{TABLE_ID}`
        ORDER BY processed_at DESC
        """
        df = client.query(query).to_dataframe()
        return df
    except Exception as e:
        st.error(f"Error connecting to BigQuery: {e}")
        # Provide fallback sample data if BigQuery not yet reachable locally
        return pd.DataFrame([
            {"filename": "sample_contract.txt", "upload_timestamp": "2026-11-20 08:18:00", "word_count": 31, "tags": ["contract", "technical"], "extracted_summary": "SERVICE LEVEL AGREEMENT & CONTRACT"},
            {"filename": "invoice_test.txt", "upload_timestamp": "2026-11-20 08:16:00", "word_count": 24, "tags": ["invoice", "report", "technical"], "extracted_summary": "QUARTERLY FINANCIAL REPORT & CLOUD INVOICE"},
            {"filename": "sample_invoice.pdf", "upload_timestamp": "2026-11-20 08:18:00", "word_count": 18, "tags": ["invoice", "technical"], "extracted_summary": "INVOICE #98234 - ACME CORP"}
        ])

df = load_data()

if df.empty:
    st.info("No documents have been processed yet. Upload a document to Cloud Storage to see it here!")
    st.stop()

# 1. Top Metrics Bar
col1, col2, col3 = st.columns(3)
all_tags = sorted(list(set([tag for tags_list in df['tags'] for tag in tags_list])))

col1.metric("Total Documents", len(df))
col2.metric("Total Words Processed", int(df['word_count'].sum()))
col3.metric("Unique Document Tags", len(all_tags))

st.divider()

# 2. Tag Filter Sidebar & Main Controls
st.subheader("Filter Documents by Tag")
selected_tags = st.multiselect(
    "Select tags to filter:",
    options=all_tags,
    default=[]
)

# Apply Filter
if selected_tags:
    filtered_df = df[df['tags'].apply(lambda tags: any(tag in selected_tags for tag in tags))]
else:
    filtered_df = df

st.write(f"Showing **{len(filtered_df)}** of **{len(df)}** documents")

# 3. Formatted Table View
display_df = filtered_df[['filename', 'upload_timestamp', 'tags', 'word_count', 'extracted_summary']].copy()
display_df['tags'] = display_df['tags'].apply(lambda x: ", ".join(x) if isinstance(x, list) else str(x))

st.dataframe(
    display_df,
    column_config={
        "filename": st.column_config.TextColumn("File Name"),
        "upload_timestamp": st.column_config.DatetimeColumn("Upload Date", format="YYYY-MM-DD HH:mm"),
        "tags": st.column_config.TextColumn("Extracted Tags"),
        "word_count": st.column_config.NumberColumn("Word Count"),
        "extracted_summary": st.column_config.TextColumn("Summary")
    },
    use_container_width=True,
    hide_index=True
)

# 4. Refresh Button
if st.button("🔄 Refresh Data"):
    st.cache_data.clear()
    st.rerun()
