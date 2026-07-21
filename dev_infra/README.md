# Development Infrastructure

The CLI has no service dependency, so no Compose file is needed now.

When a local database, queue, object store, mail catcher, or other service becomes necessary, place one Docker Compose entrypoint here. Keep it cross-platform and document health checks, ports, volumes, and reset steps.
