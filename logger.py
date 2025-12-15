import os
import csv
from datetime import datetime

def log_chat(session_id: str, query: str, response: str, is_crisis: bool) -> None:
    log_file = 'chat_logs.csv'
    file_exists = os.path.isfile(log_file)
    #check whether the file exists or not -> we must not overwrite rite
    
    #append mode
    with open(log_file, mode='a', newline='', encoding='utf-8') as csvfile:
        writer = csv.writer(csvfile)
        
        # Write header if file does not exist -> creating new file
        if not file_exists:
            writer.writerow(['Timestamp', 'Session ID', 'User Query', 'Bot Response'])
        
        # Write the chat log
        timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        writer.writerow([timestamp, session_id, query, response, is_crisis])