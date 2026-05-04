#!/bin/bash

# Wait for MinIO to be ready
echo "Waiting for MinIO to be ready..."
sleep 10

# MinIO client configuration
export MINIO_HOST=http://minio:9000
export MINIO_ROOT_USER=${MINIO_ROOT_USER:-minioadmin}
export MINIO_ROOT_PASSWORD=${MINIO_ROOT_PASSWORD:-minioadmin}

# Create buckets using MinIO client
/usr/bin/mc config host add minio $MINIO_HOST $MINIO_ROOT_USER $MINIO_ROOT_PASSWORD

# Create buckets
/usr/bin/mc mb minio/certificates --ignore-existing
/usr/bin/mc mb minio/events --ignore-existing
/usr/bin/mc mb minio/passes --ignore-existing
/usr/bin/mc mb minio/results --ignore-existing
/usr/bin/mc mb minio/uploads --ignore-existing

# Set bucket policies (make certificates and events public for reading)
/usr/bin/mc policy set public minio/certificates
/usr/bin/mc policy set public minio/events

echo "MinIO buckets created successfully!"
