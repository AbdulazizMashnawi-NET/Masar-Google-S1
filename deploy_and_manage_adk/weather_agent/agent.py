import os
from pathlib import Path
import google.auth
from dotenv import load_dotenv
from google.adk.agents import Agent
from weather_agent.tool import get_weather

root_dir = Path(__file__).parent.parent
dotenv_path = root_dir / ".env"
load_dotenv(dotenv_path=dotenv_path)

_, project_id = google.auth.default()
os.environ.setdefault("GOOGLE_CLOUD_PROJECT", project_id)
os.environ.setdefault("GOOGLE_CLOUD_LOCATION", "global")
os.environ.setdefault("GOOGLE_GENAI_USE_VERTEXAI", "True")

weather_specialist = Agent(
    name="weather_specialist",
    model="gemini-3-flash-preview",
    description="Checks the current weather for any city using the get_weather tool.",
    instruction="You are a weather specialist. Use get_weather to fetch accurate weather data for the requested city.",
    tools=[get_weather],
)

outfit_advisor = Agent(
    name="outfit_advisor",
    model="gemini-3-flash-preview",
    description="Suggests appropriate clothing and outdoor activities based on weather conditions.",
    instruction="You are an outfit and activity advisor. Based on the weather provided, suggest suitable clothes and activities.",
)

root_agent = Agent(
    name="weather_agent",
    model="gemini-3-flash-preview",
    instruction="""You are a helpful assistant coordinating weather and outfit advice.
When the user asks about the weather or what to wear in a city:
1. Delegate to weather_specialist first to get the weather.
2. Then delegate to outfit_advisor to recommend what to wear based on that weather.
Combine both into a clear, helpful response.""",
    sub_agents=[weather_specialist, outfit_advisor],
)
