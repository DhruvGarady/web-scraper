import sys
import mysql.connector
from nltk.tokenize import word_tokenize, sent_tokenize
from dotenv import load_dotenv
import os

# ----------------------------
# Load environment variables
# ----------------------------
load_dotenv()  # loads .env in current directory

DB_HOST = os.getenv("DB_HOST")
DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD")
DB_NAME = os.getenv("DB_NAME")
DB_PORT = int(os.getenv("DB_PORT", 3306))  # default MySQL port

# ----------------------------
# Load dark pattern phrases
# ----------------------------
def load_dark_patterns(path_to_file):
    with open(path_to_file, encoding="utf-8") as f:
        patterns = {line.strip().lower() for line in f if line.strip()}
    return patterns

# ----------------------------
# Find dark patterns in a text
# ----------------------------
def find_dark_patterns(text, patterns_set):
    text_lower = text.lower()
    found = [pattern for pattern in patterns_set if pattern in text_lower]
    return found

# ----------------------------
# Fetch scraped page by ID
# ----------------------------
def fetch_scraped_page(page_id):
    conn = mysql.connector.connect(
        host=DB_HOST,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME,
        port=DB_PORT
    )
    cursor = conn.cursor()
    cursor.execute(
        "SELECT url, title, remarks, page_text FROM scraped_pages WHERE id = %s",
        (page_id,)
    )
    row = cursor.fetchone()
    conn.close()
    if row:
        return {
            "url": row[0],
            "title": row[1],
            "remarks": row[2],
            "page_text": row[3]
        }
    return None

# ----------------------------
# Main
# ----------------------------
if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python nlp.py <scraped_page_id>")
        sys.exit(1)

    page_id = sys.argv[1]
    scraped_page = fetch_scraped_page(page_id)

    if not scraped_page:
        print(f"No scraped page found with ID {page_id}")
        sys.exit(1)

    dark_patterns = load_dark_patterns("LDNOOBW/dark_patterns")
    text = scraped_page["page_text"]
    matches = find_dark_patterns(text, dark_patterns)

    print(f"URL: {scraped_page['url']}")
    print(f"Title: {scraped_page['title']}")
    print(f"Remarks: {scraped_page['remarks']}")
    print(f"Text length: {len(text)}")
    print("Detected dark patterns:")
    if matches:
        for pattern in matches:
            print("-", pattern)
    else:
        print("None found")
