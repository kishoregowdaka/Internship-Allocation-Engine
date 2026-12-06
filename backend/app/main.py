from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

from allocation_engine import AllocationEngine, AllocationRequest
from allocation_engine.demo_data import generate_demo_data


app = FastAPI(title="SIH Allocation API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

engine = AllocationEngine()
demo_runs: dict[str, dict] = {}

class DemoAllocationRequest(BaseModel):
    name: str

def _run_id() -> str:
    return f"RUN-{len(demo_runs) + 1:03d}"


def _summary(result: dict) -> dict:
    metrics = result["metrics"]

    return {
        "allocated_count": metrics["allocated_count"],
        "unallocated_count": metrics["unallocated_count"],
        "average_match_score": metrics["average_match_score"],
        "seat_utilization": metrics["seat_utilization_percent"],
        "policy_compliance": all(
            metric["shortfall"] == 0 for metric in result["policy_metrics"]
        ),
    }


def _save_demo_run(name: str = "Untitled allocation run") -> dict:
    applicants, internships = generate_demo_data()

    result = engine.run(
        AllocationRequest(applicants=applicants, internships=internships)
    ).model_dump()

    allocation_run_id = _run_id()

    run = {
        "allocation_run_id": allocation_run_id,
        "name": name,
        "status": "completed",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "summary": _summary(result),
        "engine_result": result,
    }

    demo_runs[allocation_run_id] = run
    return run


@app.get("/api/health")
def health() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "allocation-api",
        "engine": "OR-Tools CP-SAT",
    }


@app.post("/api/v1/allocations/run")
def run_allocation(request: AllocationRequest):
    try:
        return engine.run(request)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@app.post("/api/v1/allocations/demo")
def run_demo_allocation() -> dict:
    return _save_demo_run()


@app.post("/api/v1/allocation/runs/demo")
def run_demo_allocation_contract_route(
    request: DemoAllocationRequest,
) -> dict:
    """Run a named synthetic allocation for the prototype."""
    return _save_demo_run(request.name)

@app.get("/api/v1/allocation/runs")
def list_allocation_runs() -> dict:
    items = [
        {
            "allocation_run_id": run["allocation_run_id"],
            "name": run["name"],
            "status": run["status"],
            "created_at": run["created_at"],
            "summary": run["summary"],
        }
        for run in reversed(list(demo_runs.values()))
    ]

    return {"items": items}


@app.get("/api/v1/allocation/runs/{allocation_run_id}")
def get_allocation_run(allocation_run_id: str) -> dict:
    run = demo_runs.get(allocation_run_id)

    if not run:
        raise HTTPException(status_code=404, detail="Allocation run not found")

    return {
        "allocation_run_id": run["allocation_run_id"],
        "status": run["status"],
        "created_at": run["created_at"],
        "summary": run["summary"],
    }


@app.get("/api/v1/allocation/runs/{allocation_run_id}/results")
def get_allocation_results(allocation_run_id: str) -> dict:
    run = demo_runs.get(allocation_run_id)

    if not run:
        raise HTTPException(status_code=404, detail="Allocation run not found")

    items = []

    for decision in run["engine_result"]["decisions"]:
        if decision["status"] != "allocated":
            continue

        breakdown = decision["score_breakdown"]

        items.append(
            {
                "applicant_id": decision["applicant_id"],
                "internship_id": decision["internship_id"],
                "match_score": decision["match_score"],
                "status": decision["status"],
                "explanation": {
                    "skill_compatibility": breakdown["skills"],
                    "qualification_match": breakdown["qualification"],
                    "sector_preference": breakdown["sector"],
                    "location_preference": breakdown["location"],
                },
                "engine_explanation": decision["explanation"],
            }
        )

    return {
        "items": items,
        "metrics": run["engine_result"]["metrics"],
    }