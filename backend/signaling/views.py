from django.http import JsonResponse

from rooms.models import Room
from signaling.consumers import SignalingConsumer

from asgiref.sync import sync_to_async


@sync_to_async
def is_authenticated(request):
    return request.user.is_authenticated


async def get_call_status(request, room_id):
    try:
        if not await is_authenticated(request):
            return JsonResponse({
                "error": {
                    "code": "not_authenticated",
                    "message": "Требуется авторизация"
                }
            }, status=401)

        SignalingConsumer.initialize_room_service()

        is_active = await SignalingConsumer.room_service.call_exists(room_id)
        is_owner = await Room.async_is_owner(request.user.id, room_id)

        print(is_active, is_owner)

        return JsonResponse({
            "active": is_active,
            "isOwner": is_owner
        }, status=200)

    except Exception:
        return JsonResponse({
            "error": {
                "code": "internal_error",
                "message": "Внутренняя ошибка сервера"
            }
        }, status=500)
