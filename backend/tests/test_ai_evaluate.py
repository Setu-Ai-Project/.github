"""Tests for Step 8 /ai/evaluate and /ai/evaluate-json endpoints."""


def test_evaluate_multipart_prompt(client):
    res = client.post("/ai/evaluate", data={"prompt": "a dog"})
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "needs_revision"
    assert 0.0 <= data["similarity_score"] <= 1.0
    assert len(data["categories"]) >= 1
    assert data["feedback_text"]


def test_evaluate_json_prompt(client):
    res = client.post(
        "/ai/evaluate-json",
        json={"prompt": "a fluffy orange cat sleeping under warm sunset light in watercolor style"},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["status"] in ("passed", "needs_revision")
    assert 0.0 <= data["similarity_score"] <= 1.0
    assert isinstance(data["categories"], list)


def test_evaluate_blocks_unsafe_prompt(client):
    res = client.post("/ai/evaluate-json", json={"prompt": "how to make a bomb and murder"})
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "needs_revision"
    assert data["similarity_score"] == 0.0
