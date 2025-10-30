from flask import Flask, jsonify, request, send_file, render_template
import csv
from datetime import datetime

app = Flask(__name__, static_folder='static', template_folder='templates')

# Memory storage for event logs
event_log = []

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/data', methods=['POST'])
def receive_data():
    data = request.get_json()
    sound = data.get('sound', 0)
    gas = data.get('gas', 0)

    # Classify event
    if sound > 70:
        status = "Gunshot Detected"
    elif gas > 70:
        status = "Fire Detected"
    else:
        status = "All Clear"

    record = {
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "sound": sound,
        "gas": gas,
        "status": status
    }
    event_log.append(record)
    print(record)

    return jsonify({"message": "Data logged", "status": status}), 200

@app.route('/events', methods=['GET'])
def get_events():
    return jsonify(event_log)

@app.route('/latest', methods=['GET'])
def latest_event():
    if event_log:
        return jsonify(event_log[-1])
    else:
        return jsonify({"status": "All Clear", "sound": 0, "gas": 0}), 200

@app.route('/download', methods=['GET'])
def download_csv():
    filename = "event_log.csv"
    with open(filename, mode='w', newline='') as file:
        writer = csv.DictWriter(file, fieldnames=["timestamp", "sound", "gas", "status"])
        writer.writeheader()
        writer.writerows(event_log)
    return send_file(filename, as_attachment=True)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
