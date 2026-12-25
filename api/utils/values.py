from typing import TypeVar

T = TypeVar("T")


def null_if_zero(value: T | None) -> T | None:
    if value is None or value == 0:
        return None
    return value
