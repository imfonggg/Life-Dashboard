from models import Goal, User
from ownership import get_owned_goal
from schemas import GoalCreate, GoalUpdate
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from security import get_current_user
from database import get_db

router = APIRouter(prefix="/goals", tags=["goals"])

NON_NULLABLE_FIELDS = ("title", "progress", "status")

@router.get("")
def read_goals(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Goal).filter(Goal.user_id == current_user.id).all()

@router.post("")
def create_goal(
    payload: GoalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    title = payload.title.strip()
    if not title:
        raise HTTPException(status_code=400, detail="Goal title is required")
    goal = Goal(
        user_id = current_user.id,
        title = title,
        description = payload.description,
        target_date = payload.target_date,
        progress = payload.progress,
        status = payload.status
    )
    db.add(goal)
    db.commit()
    db.refresh(goal)
    return goal

@router.get("/{goal_id}")
def read_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_owned_goal(db, current_user, goal_id)

@router.patch("/{goal_id}")
def update_goal(
    goal_id: int,
    payload: GoalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    goal = get_owned_goal(db, current_user, goal_id)
    updates = payload.model_dump(exclude_unset=True)
    if "title" in updates:
        if updates["title"] is None or not updates["title"].strip():
            raise HTTPException(status_code=400, detail="Task title is required")
        updates["title"] = updates["title"].strip()
    for field in NON_NULLABLE_FIELDS:
        if field in updates and updates[field] is None:
            raise HTTPException(status_code=400, detail=f"Goal {field} cannot be empty")

    for field, value in updates.items():
        setattr(goal, field, value)
    db.commit()
    db.refresh(goal)
    return goal

@router.delete("/{goal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    goal = get_owned_goal(db, current_user, goal_id)
    db.delete(goal)
    db.commit()