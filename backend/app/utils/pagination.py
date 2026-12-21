import math
from typing import TypeVar, List, Dict, Any, Tuple
from sqlalchemy.orm import Query

T = TypeVar("T")

def paginate_query(
    query: Query,
    page: int = 1,
    size: int = 20,
    max_size: int = 100
) -> Tuple[List[Any], int, int]:
    """
    Paginates a SQLAlchemy query.
    Returns: (items, total_count, total_pages)
    """
    page = max(1, page)
    size = min(max(1, size), max_size)
    
    total = query.count()
    pages = math.ceil(total / size) if total > 0 else 1
    
    items = query.offset((page - 1) * size).limit(size).all()
    return items, total, pages
