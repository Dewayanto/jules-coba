from fastapi import FastAPI
from pydantic import BaseModel
from typing import List
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
import io
import json

app = FastAPI()

# CORS configuration
origins = [
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ResearchInput(BaseModel):
    topic: str
    variables: List[str]

@app.get("/")
def read_root():
    return {"Hello": "World"}

@app.post("/input")
def process_input(data: ResearchInput):
    # For now, just return the received data
    return {"topic": data.topic, "variables": data.variables}

@app.post("/generate_proposal")
def generate_proposal(data: ResearchInput):
    # In a real application, this would call an LLM.
    # For now, we'll return a dummy proposal.
    proposal = f"This is a proposal for a research project on the topic of '{data.topic}'. " \
               f"The key variables to be investigated are: {', '.join(data.variables)}."
    return {"proposal": proposal}

@app.post("/simulate_data")
def simulate_data(data: ResearchInput):
    # In a real application, this would generate more complex data.
    # For now, we'll return a simple dictionary with dummy data.
    simulated_data = {variable: [1, 2, 3, 4, 5] for variable in data.variables}
    return {"simulated_data": simulated_data}

@app.post("/generate_chapter4")
def generate_chapter4(data: ResearchInput):
    # In a real application, this would use the simulated data to generate a chapter.
    # For now, we'll return a dummy chapter.
    chapter4 = f"Chapter IV: Analysis of '{data.topic}'.\n\n" \
               f"This chapter analyzes the simulated data for the variables: {', '.join(data.variables)}. " \
               f"The analysis reveals significant findings."
    return {"chapter4": chapter4}

@app.post("/assemble_thesis")
def assemble_thesis(data: ResearchInput):
    # 1. Generate Proposal
    proposal = generate_proposal(data)['proposal']

    # 2. Simulate Data
    simulated_data = simulate_data(data)['simulated_data']
    simulated_data_str = json.dumps(simulated_data, indent=2)

    # 3. Generate Chapter 4
    chapter4 = generate_chapter4(data)['chapter4']

    # 4. Assemble the document
    full_thesis = f"THESIS\n\nTopic: {data.topic}\n\n"
    full_thesis += "PROPOSAL\n" + "="*20 + f"\n{proposal}\n\n"
    full_thesis += "SIMULATED DATA\n" + "="*20 + f"\n{simulated_data_str}\n\n"
    full_thesis += "CHAPTER IV\n" + "="*20 + f"\n{chapter4}\n\n"

    # 5. Make it downloadable
    file_like_object = io.StringIO(full_thesis)
    return StreamingResponse(file_like_object, media_type="text/plain", headers={
        "Content-Disposition": "attachment; filename=thesis_draft.txt"
    })
