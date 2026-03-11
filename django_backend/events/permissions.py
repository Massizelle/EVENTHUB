from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminOrReadOnly(BasePermission):
    """
    Admin/editor can modify. Viewer (or authenticated) can only read.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method in SAFE_METHODS:
            return True
        # Check if user is in 'editors' group or is staff
        return request.user.is_staff or request.user.groups.filter(name='editor').exists()
