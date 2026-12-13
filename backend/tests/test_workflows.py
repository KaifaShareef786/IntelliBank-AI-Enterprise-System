from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_workflow_catalogue_is_simulation_only():
    response = client.get('/workflows')
    assert response.status_code == 200
    assert response.json()['execution_mode'] == 'simulation_only'
    assert len(response.json()['workflows']) >= 8

def test_workflow_run_requires_human_approval_and_has_no_side_effects():
    response = client.post('/workflows/run', json={'workflow_id': 'WF-001'})
    assert response.status_code == 200
    body = response.json()
    assert body['status'] == 'simulated_completed'
    assert body['approval_required'] is True
    assert body['external_side_effects'] is False

def test_unknown_workflow_rejected():
    response = client.post('/workflows/run', json={'workflow_id': 'WF-999'})
    assert response.status_code == 404
