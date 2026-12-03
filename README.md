# Gym Log

A small Git-backed workout log with a static dashboard.

## Schema

Catalogs are intentionally minimal:

- `data/exercises.json`: `{ "id", "name", "aliases"? }`
- `data/locations.json`: `{ "id", "name", "aliases"? }`

Each workout is stored at `data/workouts/YYYY-MM-DD_ID.json`:

```json
{
  "id": "workout-id",
  "date": "2026-09-10",
  "location": "gym-id",
  "exercises": [
    {
      "exercise": "preacher-curl",
      "equipment": "preacher-curl-machine",
      "sets": [
        {
          "id": "set-id",
          "load": 80,
          "unit": "lb",
          "reps": 10,
          "rir": 2,
          "side": "left"
        }
      ]
    }
  ]
}
```

`side` may be `left`, `right`, or `n/a`. If omitted, it means `n/a`. `n/a` means sidedness does not apply and is treated in the UI as the ordinary unsuffixed location/exercise/equipment case.

Optional set fields are `rir`, `rpe`, `side`, `kind`, and `notes`. `kind` is `working`, `warmup`, or `drop`.

Zero reps records a failed attempt, not a completed lift. Failed attempts are excluded from strength estimates and records.

## Comparison rule

The only comparable identity is:

`location + exercise + equipment + side`

Different locations or equipment are never pooled, normalized, or converted into one another. The only numeric conversion is lb ↔ kg. Left and right stay separate. `n/a` is treated as the plain location/exercise/equipment case.

There is no `load_scope`, `load_basis`, `limbs_sharing_load`, or `equipment_type`.

## Commands

```bash
python scripts/gymlog.py check
python scripts/gymlog.py build
python -m unittest tests/test_gymlog.py
node tests/test_dashboard.js
```

## Deployment troubleshooting

GitHub Pages expects a single `github-pages` artifact per workflow run. Re-running the build job within an existing run can leave multiple same-named artifacts and cause `actions/deploy-pages` to fail. In that case, start a fresh workflow run with a new commit instead of retrying the build job in the original run.
