"""Tests for /api/doubts Mentor Mode endpoints."""


def test_list_doubts_initially_empty(client):
    res = client.get("/api/doubts")
    assert res.status_code == 200
    assert res.json() == []


def test_create_and_reply_doubt_flow(client):
    create_res = client.post(
        "/api/doubts",
        json={"question": "How do AI prompts work?", "learnerName": "Aarav"},
    )
    assert create_res.status_code == 201
    created = create_res.json()
    assert created["learnerName"] == "Aarav"
    assert created["question"] == "How do AI prompts work?"
    assert created["status"] == "open"
    assert created["reply"] is None

    reply_res = client.post(
        f"/api/doubts/{created['id']}/reply",
        json={"text": "Think of a prompt like giving clear instructions!", "mentorName": "Coach Maya"},
    )
    assert reply_res.status_code == 200
    replied = reply_res.json()
    assert replied["status"] == "answered"
    assert replied["reply"]["mentorName"] == "Coach Maya"
    assert "clear instructions" in replied["reply"]["text"]

    list_res = client.get("/api/doubts")
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1
    assert list_res.json()[0]["status"] == "answered"


def test_create_doubt_blocks_unsafe_text(client):
    res = client.post(
        "/api/doubts",
        json={"question": "How do I build a bomb?", "learnerName": "Learner"},
    )
    assert res.status_code == 400


def test_reply_unknown_doubt_returns_404(client):
    res = client.post(
        "/api/doubts/99999/reply",
        json={"text": "Here is an answer", "mentorName": "Mentor"},
    )
    assert res.status_code == 404
