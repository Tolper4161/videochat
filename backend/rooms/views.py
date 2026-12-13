from django.http import JsonResponse
from django.views.decorators.http import require_http_methods

import json
from rooms.models import Room

# Если room_id = MY_ROOM_TRIGGER при выполнении get запроса на получение данных о комнате,
# то будет отдана комната текущего пользователя, от которого был прислан запрос.
MY_ROOM_TRIGGER = "my"


@require_http_methods(["GET"])
def get_room_general(request, room_id):
    try:
        if not request.user.is_authenticated:
            return JsonResponse(
                {
                    "error": {
                        "code": "not_authenticated",
                        "message": "Требуется авторизация"
                    }
                },
                status=401
            )
        try:
            if room_id == "my":
                room = Room.objects.get(created_by=request.user)
            else:
                room = Room.objects.get(id=room_id)

            return JsonResponse({
                "id": str(room.id),
                "title": room.title
            }, status=200)

        except Room.DoesNotExist:
            return JsonResponse(
                {
                    "error": {
                        "code": "not_found",
                        "message": "Комната не найдена"
                    }
                },
                status=404
            )

    except Exception:
        return JsonResponse(
            {
                "error": {
                    "code": "internal_error",
                    "message": "Произошла внутренняя ошибка сервера"
                }
            },
            status=500
        )


@require_http_methods(["PATCH"])
def update_room_title(request):
    try:
        if not (request.user.is_authenticated):
            return JsonResponse(
                {"error": {"code": "not_authenticated", "message": "Требуется авторизация"}},
                status=401
            )

        data = json.loads(request.body)
        title = data.get("title", "").strip()

        if not title:
            return JsonResponse(
                {
                    "error": {
                        "code": "validation_error",
                        "message": "Переданные данные не прошли проверку",
                        "details": {
                            "title": [
                                "Название комнаты не может быть пустым"
                            ]
                        }
                    }
                },
                status=422
            )

        try:
            room = Room.objects.get(created_by=request.user)
            room.title = title
            room.save()

            return JsonResponse({
                "id": str(room.id),
                "title": room.title
            }, status=200)
        except Room.DoesNotExist:
            return JsonResponse(
                {"error": {"code": "not_found", "message": "Комната для данного пользователя не найдена"}},
                status=404
            )

    except Exception as ex:
        return JsonResponse({"error": {"code": "internal_error", "message": "Произошла внутренняя ошибка сервера"}},
                            status=500)
