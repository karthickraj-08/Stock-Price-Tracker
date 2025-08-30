from flask import Flask, render_template, request
import requests
import json

app = Flask(__name__)

API_KEY = 'S3OKY8YB5YUNNFL3'

@app.route("/", methods=["GET", "POST"])
def index():
    chart_data = {}
    if request.method == "POST":
        symbol = request.form["symbol"].upper()
        url = f"https://www.alphavantage.co/query?function=TIME_SERIES_INTRADAY&symbol={symbol}&interval=5min&apikey={API_KEY}"
        response = requests.get(url)
        data = response.json()

        if "Time Series (5min)" in data:
            time_series = data["Time Series (5min)"]
            times = list(time_series.keys())[:10]
            prices = [float(time_series[time]["1. open"]) for time in times]
            chart_data = {
                "times": times[::-1],
                "prices": prices[::-1],
                "symbol": symbol
            }
        else:
            chart_data = {"error": "Invalid Symbol or API Limit Reached"}

    return render_template("index.html", data=chart_data)

if __name__ == "__main__":
    app.run(debug=True)
