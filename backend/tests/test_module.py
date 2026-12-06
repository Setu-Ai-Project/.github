from models.module import Module


def _make_module(session, **overrides):
    defaults = {"title": "Test Module", "description": "A test module.", "order": 1}
    defaults.update(overrides)
    module = Module(**defaults)
    session.add(module)
    session.commit()
    session.refresh(module)
    return module


def test_list_modules_empty(client):
    response = client.get("/modules/")
    assert response.status_code == 200
    assert response.json() == []


def test_list_modules_ordered_by_order(client, session):
    _make_module(session, title="Second", order=2)
    _make_module(session, title="First", order=1)

    response = client.get("/modules/")
    assert response.status_code == 200
    titles = [module["title"] for module in response.json()]
    assert titles == ["First", "Second"]


def test_get_module_by_id(client, session):
    module = _make_module(session)

    response = client.get(f"/modules/{module.id}")
    assert response.status_code == 200
    assert response.json()["title"] == "Test Module"


def test_get_module_not_found(client):
    response = client.get("/modules/999")
    assert response.status_code == 404


def test_get_module_lesson_quiz_and_challenge(client, session):
    module = _make_module(session, title="What Is AI?", description="Intro to AI", order=1)

    lesson_res = client.get(f"/modules/{module.id}/lesson")
    assert lesson_res.status_code == 200
    assert lesson_res.json()["title"] == "What Is AI?"
    assert len(lesson_res.json()["sections"]) >= 1

    quiz_res = client.get(f"/modules/{module.id}/quiz")
    assert quiz_res.status_code == 200
    questions = quiz_res.json()["questions"]
    assert len(questions) >= 1
    assert "correct_index" not in questions[0]

    check_res = client.post(
        f"/modules/{module.id}/quiz/check",
        json={"question_id": questions[0]["id"], "selected_index": 0},
    )
    assert check_res.status_code == 200
    assert "correct" in check_res.json()
    assert "explanation" in check_res.json()

    challenge_res = client.get(f"/modules/{module.id}/challenge")
    assert challenge_res.status_code == 200
    assert challenge_res.json()["module_id"] == module.id
    assert len(challenge_res.json()["hints"]) >= 1
