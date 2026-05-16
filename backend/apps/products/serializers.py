from rest_framework import serializers
from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    """Serializer for Product model (public)."""

    image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'price_per_kg',
            'description', 'image', 'is_active'
        ]
        read_only_fields = ['id', 'slug']

    def get_image(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None

    def validate_name(self, value):
        if len(value.strip()) < 3:
            raise serializers.ValidationError("Product name must be at least 3 characters.")
        return value.strip()

    def validate_price_per_kg(self, value):
        if value <= 0:
            raise serializers.ValidationError("Price must be positive.")
        return value
