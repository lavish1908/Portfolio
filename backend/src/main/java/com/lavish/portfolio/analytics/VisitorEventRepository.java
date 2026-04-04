package com.lavish.portfolio.analytics;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface VisitorEventRepository extends JpaRepository<VisitorEvent, Long> {
    long countByVisitDate(LocalDate date);
    long countByVisitDateAndEventType(LocalDate date, String eventType);
    long countByEventType(String eventType);

    @Query("SELECT COUNT(DISTINCT v.visitorId) FROM VisitorEvent v WHERE v.visitDate = :date")
    long countUniqueVisitorsByDate(@Param("date") LocalDate date);

    @Query("SELECT COUNT(DISTINCT v.visitorId) FROM VisitorEvent v")
    long countTotalUniqueVisitors();

    @Query("SELECT v.ipAddress, COUNT(v) as cnt FROM VisitorEvent v GROUP BY v.ipAddress ORDER BY cnt DESC")
    List<Object[]> topIpAddresses();

    @Query("SELECT v.visitDate, COUNT(DISTINCT v.visitorId) FROM VisitorEvent v GROUP BY v.visitDate ORDER BY v.visitDate DESC")
    List<Object[]> dailyUniqueVisitors();

    long countByVisitorIdAndEventTypeAndVisitDate(String visitorId, String eventType, LocalDate date);
    long countByIpAddressAndEventTypeAndCreatedAtAfter(String ip, String eventType, java.time.Instant since);
}
