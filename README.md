## Start Cassandra server

### завантажити і запустити Cassandra (порт 9042 для CQL)
```bash
docker run -d --name cassandra -p 9042:9042 cassandra:4.1
```

### підключитися через cqlsh (якщо встановлено) або через контейнер:
```bash
docker exec -it cassandra cqlsh
```


