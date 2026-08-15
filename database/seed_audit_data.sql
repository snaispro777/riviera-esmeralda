-- =============================================================================
-- RIVIERA ESMERALDA – Script de Auditoría: Poblado masivo de datos
-- Período: Enero 2026 – Agosto 2026 (7+ meses continuos)
-- =============================================================================
-- Este script genera datos coherentes y realistas para auditar el
-- comportamiento de la aplicación bajo carga operativa sostenida.
--
-- Volumen generado:
--   • 15 empleados (5 guías, 5 choferes, 5 vendedores)
--   • ~250 tours (1-2 por día laborable, 7 meses)
--   • ~1,200+ reservaciones (~5 por tour promedio)
--   • ~3,000+ asientos reservados (~2-3 por reservación)
--   • ~1,200+ items de reservación (1 por reservación)
--   • ~1,200+ boletas electrónicas (1 por reservación)
-- =============================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- =============================================================================
-- 1. LIMPIAR TABLAS (preservar employee_types, borrar lo demás)
-- =============================================================================
DELETE FROM electronic_tickets;
DELETE FROM reservation_items;
DELETE FROM reserved_seats;
DELETE FROM reservations;
DELETE FROM tours;
DELETE FROM employees;

-- Reset auto-increment counters
ALTER TABLE employees AUTO_INCREMENT = 1;
ALTER TABLE tours AUTO_INCREMENT = 1;
ALTER TABLE reservations AUTO_INCREMENT = 1;
ALTER TABLE reserved_seats AUTO_INCREMENT = 1;
ALTER TABLE reservation_items AUTO_INCREMENT = 1;
ALTER TABLE electronic_tickets AUTO_INCREMENT = 1;

-- =============================================================================
-- 2. EMPLEADOS – 15 empleados realistas (peruanos)
-- =============================================================================
-- Guías (employee_type_id = 1)
INSERT INTO employees (id, first_name, last_name, cellphone, email, employee_type_id, company_retention, dni, created_at, updated_at) VALUES
(1,  'Carlos',   'Huamán Quispe',     '951100101', 'carlos.huaman@rivieraesmeralda.pe',    1, 0.00,  '70145201', '2025-12-15 08:00:00', '2025-12-15 08:00:00'),
(2,  'María',    'Condori Flores',    '951100102', 'maria.condori@rivieraesmeralda.pe',     1, 0.00,  '70145202', '2025-12-15 08:00:00', '2025-12-15 08:00:00'),
(3,  'Jorge',    'Quispe Mamani',     '951100103', 'jorge.quispe@rivieraesmeralda.pe',      1, 0.00,  '70145203', '2025-12-15 08:00:00', '2025-12-15 08:00:00'),
(4,  'Ana',      'Ramos Gutierrez',   '951100104', 'ana.ramos@rivieraesmeralda.pe',         1, 0.00,  '70145204', '2025-12-15 08:00:00', '2025-12-15 08:00:00'),
(5,  'Pedro',    'Chávez Ríos',       '951100105', 'pedro.chavez@rivieraesmeralda.pe',      1, 0.00,  '70145205', '2025-12-15 08:00:00', '2025-12-15 08:00:00');

-- Choferes (employee_type_id = 2)
INSERT INTO employees (id, first_name, last_name, cellphone, email, employee_type_id, company_retention, dni, created_at, updated_at) VALUES
(6,  'Luis',     'Torres Vargas',     '951200201', 'luis.torres@rivieraesmeralda.pe',       2, 0.00,  '70245301', '2025-12-15 08:00:00', '2025-12-15 08:00:00'),
(7,  'Roberto',  'Fernández Díaz',    '951200202', 'roberto.fernandez@rivieraesmeralda.pe', 2, 0.00,  '70245302', '2025-12-15 08:00:00', '2025-12-15 08:00:00'),
(8,  'Miguel',   'Sánchez Paredes',   '951200203', 'miguel.sanchez@rivieraesmeralda.pe',    2, 0.00,  '70245303', '2025-12-15 08:00:00', '2025-12-15 08:00:00'),
(9,  'Raúl',     'Mendoza Castro',    '951200204', 'raul.mendoza@rivieraesmeralda.pe',      2, 0.00,  '70245304', '2025-12-15 08:00:00', '2025-12-15 08:00:00'),
(10, 'Fernando', 'Rojas Espinoza',    '951200205', 'fernando.rojas@rivieraesmeralda.pe',    2, 0.00,  '70245305', '2025-12-15 08:00:00', '2025-12-15 08:00:00');

-- Vendedores (employee_type_id = 3) - Retención para la empresa S/ 15.00 por asiento por defecto
INSERT INTO employees (id, first_name, last_name, cellphone, email, employee_type_id, company_retention, dni, created_at, updated_at) VALUES
(11, 'Patricia', 'Vidal López',       '951300301', 'patricia.vidal@rivieraesmeralda.pe',    3, 15.00, '70345401', '2025-12-15 08:00:00', '2025-12-15 08:00:00'),
(12, 'Carmen',   'Delgado Herrera',   '951300302', 'carmen.delgado@rivieraesmeralda.pe',    3, 15.00, '70345402', '2025-12-15 08:00:00', '2025-12-15 08:00:00'),
(13, 'Rosa',     'Palacios Silva',    '951300303', 'rosa.palacios@rivieraesmeralda.pe',     3, 15.00, '70345403', '2025-12-15 08:00:00', '2025-12-15 08:00:00'),
(14, 'Oficina',  'Riviera',           '904405681', 'oficina@rivieraesmeralda.pe',            3, 15.00, '70345404', '2025-12-15 08:00:00', '2025-12-15 08:00:00'),
(15, 'Javier',   'Castillo Núñez',    '951300305', 'javier.castillo@rivieraesmeralda.pe',   3, 15.00, '70345405', '2025-12-15 08:00:00', '2025-12-15 08:00:00');


-- =============================================================================
-- 3. TOURS – Generación con procedimiento almacenado temporal
-- =============================================================================
DROP PROCEDURE IF EXISTS seed_tours;
DELIMITER $$

CREATE PROCEDURE seed_tours()
BEGIN
    DECLARE v_date DATE DEFAULT '2026-01-01';
    DECLARE v_end_date DATE DEFAULT '2026-08-07';
    DECLARE v_tours_today INT;
    DECLARE v_departure_hour INT;
    DECLARE v_arrival_hour INT;
    DECLARE v_driver_id INT;
    DECLARE v_guider_id INT;
    DECLARE v_duration INT;
    DECLARE v_tour_counter INT DEFAULT 0;

    WHILE v_date <= v_end_date DO
        -- Determinar cuántos tours hoy (1 o 2, con 30% probabilidad de 2)
        IF RAND() < 0.30 THEN
            SET v_tours_today = 2;
        ELSE
            SET v_tours_today = 1;
        END IF;

        -- Los domingos no hay tours (día libre)
        IF DAYOFWEEK(v_date) = 1 THEN
            SET v_tours_today = 0;
        END IF;

        SET @t = 0;
        WHILE @t < v_tours_today DO
            SET v_tour_counter = v_tour_counter + 1;

            -- Horarios variados
            IF @t = 0 THEN
                SET v_departure_hour = 7 + FLOOR(RAND() * 2); -- 07:00 o 08:00
            ELSE
                SET v_departure_hour = 13 + FLOOR(RAND() * 2); -- 13:00 o 14:00
            END IF;

            SET v_duration = 7 + FLOOR(RAND() * 3); -- 7, 8 o 9 horas
            SET v_arrival_hour = v_departure_hour + v_duration;

            -- Rotar choferes (IDs 6-10) y guías (IDs 1-5)
            SET v_driver_id = 6 + (v_tour_counter % 5);
            SET v_guider_id = 1 + (v_tour_counter % 5);

            INSERT INTO tours (date, departure_time, arrival_time, duration, driver_id, guider_id, created_at, updated_at)
            VALUES (
                v_date,
                CONCAT(v_date, ' ', LPAD(v_departure_hour, 2, '0'), ':00:00'),
                CONCAT(v_date, ' ', LPAD(v_arrival_hour, 2, '0'), ':00:00'),
                v_duration,
                v_driver_id,
                v_guider_id,
                CONCAT(v_date, ' ', LPAD(GREATEST(v_departure_hour - 1, 0), 2, '0'), ':30:00'),
                CONCAT(v_date, ' ', LPAD(GREATEST(v_departure_hour - 1, 0), 2, '0'), ':30:00')
            );

            SET @t = @t + 1;
        END WHILE;

        SET v_date = DATE_ADD(v_date, INTERVAL 1 DAY);
    END WHILE;
END$$

DELIMITER ;

CALL seed_tours();
DROP PROCEDURE IF EXISTS seed_tours;


-- =============================================================================
-- 4. RESERVACIONES, ASIENTOS, ITEMS Y BOLETAS ELECTRÓNICAS
-- =============================================================================
DROP PROCEDURE IF EXISTS seed_reservations;
DELIMITER $$

CREATE PROCEDURE seed_reservations()
BEGIN
    DECLARE v_tour_id INT;
    DECLARE v_tour_date DATE;
    DECLARE v_tour_created_at DATETIME;
    DECLARE v_num_reservations INT;
    DECLARE v_reservation_id INT;
    DECLARE v_seller_id INT;
    DECLARE v_num_seats INT;
    DECLARE v_price DECIMAL(10,2);
    DECLARE v_total_price DECIMAL(10,2);
    DECLARE v_seat_counter INT;
    DECLARE v_floor INT;
    DECLARE v_seat INT;
    DECLARE v_ticket_number INT DEFAULT 0;
    DECLARE v_color_idx INT DEFAULT 0;
    DECLARE v_reservation_counter INT DEFAULT 0;
    DECLARE v_seat_offset INT;
    DECLARE v_customer_counter INT DEFAULT 0;

    -- Nombres peruanos para generar clientes
    DECLARE v_first_names VARCHAR(2000) DEFAULT 'José,María,Juan,Ana,Luis,Carmen,Carlos,Rosa,Miguel,Patricia,Pedro,Elena,Jorge,Luz,Roberto,Silvia,Fernando,Gloria,Ricardo,Teresa,Andrés,Lucía,Raúl,Beatriz,Alberto,Mónica,Eduardo,Claudia,Oscar,Diana,Víctor,Isabel,Francisco,Sandra,Manuel,Laura,Alejandro,Norma,Daniel,Pilar,Gustavo,Rocío,Arturo,Nancy,Marco,Gabriela,Julio,Yolanda,Enrique,Martha';
    DECLARE v_last_names VARCHAR(2000) DEFAULT 'García,Rodríguez,Martínez,López,Hernández,González,Pérez,Sánchez,Ramírez,Torres,Flores,Rivera,Gómez,Díaz,Cruz,Morales,Reyes,Gutiérrez,Ortiz,Ramos,Vargas,Castillo,Jiménez,Mendoza,Ruiz,Herrera,Medina,Aguilar,Peña,Chávez,Vega,Castro,Campos,Romero,Salazar,Silva,Delgado,Espinoza,Rojas,Navarro,Quispe,Huamán,Condori,Mamani,Apaza,Ccama,Choquehuanca,Ticona,Pari,Cusi';

    DECLARE v_fn VARCHAR(100);
    DECLARE v_ln1 VARCHAR(100);
    DECLARE v_ln2 VARCHAR(100);

    -- Colores para grupos de reservación
    DECLARE v_colors VARCHAR(500) DEFAULT '#2563EB,#DC2626,#16A34A,#D97706,#7C3AED,#EC4899,#0D9488,#EA580C,#4F46E5,#059669,#B91C1C,#1D4ED8';

    -- Cursor para iterar tours
    DECLARE v_done INT DEFAULT 0;
    DECLARE cur_tours CURSOR FOR SELECT id, date, created_at FROM tours ORDER BY id;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;

    OPEN cur_tours;

    tour_loop: LOOP
        FETCH cur_tours INTO v_tour_id, v_tour_date, v_tour_created_at;
        IF v_done THEN
            LEAVE tour_loop;
        END IF;

        -- Número de reservaciones para este tour (3-8)
        SET v_num_reservations = 3 + FLOOR(RAND() * 6);

        -- Offset de asientos para este tour (evitar colisiones entre reservaciones del mismo tour)
        SET v_seat_offset = 0;

        SET @r = 0;
        WHILE @r < v_num_reservations DO
            SET v_reservation_counter = v_reservation_counter + 1;
            SET v_customer_counter = v_customer_counter + 1;
            SET v_ticket_number = v_ticket_number + 1;

            -- Seleccionar vendedor rotativo (IDs 11-15)
            SET v_seller_id = 11 + (@r % 5);

            -- Número de asientos para esta reservación (1-4)
            SET v_num_seats = 1 + FLOOR(RAND() * 4);

            -- Verificar que no superemos 42 asientos por tour (21 por piso × 2 pisos)
            IF v_seat_offset + v_num_seats > 42 THEN
                SET v_num_seats = 42 - v_seat_offset;
            END IF;

            IF v_num_seats > 0 THEN
                -- Precio por asiento según temporada
                -- Enero-Feb: temporada baja (35-65), Mar-Abr: media (50-85),
                -- May-Jul: temporada alta (65-120), Ago: media-alta (55-100)
                IF MONTH(v_tour_date) IN (1, 2) THEN
                    SET v_price = 35 + FLOOR(RAND() * 31);
                ELSEIF MONTH(v_tour_date) IN (3, 4) THEN
                    SET v_price = 50 + FLOOR(RAND() * 36);
                ELSEIF MONTH(v_tour_date) IN (5, 6, 7) THEN
                    SET v_price = 65 + FLOOR(RAND() * 56);
                ELSE
                    SET v_price = 55 + FLOOR(RAND() * 46);
                END IF;

                SET v_total_price = v_num_seats * v_price;

                -- Generar nombre de cliente variado
                SET v_fn  = SUBSTRING_INDEX(SUBSTRING_INDEX(v_first_names, ',', 1 + (v_customer_counter % 50)), ',', -1);
                SET v_ln1 = SUBSTRING_INDEX(SUBSTRING_INDEX(v_last_names,  ',', 1 + (v_customer_counter % 50)), ',', -1);
                SET v_ln2 = SUBSTRING_INDEX(SUBSTRING_INDEX(v_last_names,  ',', 1 + ((v_customer_counter + 17) % 50)), ',', -1);

                SET v_color_idx = v_reservation_counter % 12;

                INSERT INTO reservations (
                    customer_first_name, customer_last_name, customer_dni, customer_phone,
                    description, tour_id, seller_id, color_group,
                    total_selling_price, created_at, updated_at
                ) VALUES (
                    v_fn,
                    CONCAT(v_ln1, ' ', v_ln2),
                    LPAD(40000000 + v_customer_counter, 8, '0'),
                    CONCAT('9', LPAD(FLOOR(10000000 + RAND() * 90000000), 8, '0')),
                    CASE
                        WHEN RAND() < 0.3 THEN 'Familia completa'
                        WHEN RAND() < 0.5 THEN 'Tour grupal'
                        WHEN RAND() < 0.7 THEN CONCAT('Reserva #', v_reservation_counter)
                        ELSE NULL
                    END,
                    v_tour_id,
                    v_seller_id,
                    SUBSTRING_INDEX(SUBSTRING_INDEX(v_colors, ',', 1 + v_color_idx), ',', -1),
                    v_total_price,
                    DATE_ADD(v_tour_created_at, INTERVAL (FLOOR(RAND() * 48)) HOUR),
                    DATE_ADD(v_tour_created_at, INTERVAL (FLOOR(RAND() * 48)) HOUR)
                );

                SET v_reservation_id = LAST_INSERT_ID();

                -- Insertar asientos reservados (secuenciales, sin colisión dentro del tour)
                SET v_seat_counter = 0;
                WHILE v_seat_counter < v_num_seats DO
                    SET v_seat_offset = v_seat_offset + 1;

                    -- Piso 1: asientos 1-21, Piso 2: asientos 1-21
                    IF v_seat_offset <= 21 THEN
                        SET v_floor = 1;
                        SET v_seat = v_seat_offset;
                    ELSE
                        SET v_floor = 2;
                        SET v_seat = v_seat_offset - 21;
                    END IF;

                    INSERT INTO reserved_seats (seat_number, floor_number, reservation_id, tour_id)
                    VALUES (v_seat, v_floor, v_reservation_id, v_tour_id);

                    SET v_seat_counter = v_seat_counter + 1;
                END WHILE;

                -- Insertar item de reservación
                INSERT INTO reservation_items (reservation_id, quantity, price, subtotal, created_at, updated_at)
                VALUES (
                    v_reservation_id,
                    v_num_seats,
                    v_price,
                    v_total_price,
                    DATE_ADD(v_tour_created_at, INTERVAL (FLOOR(RAND() * 48)) HOUR),
                    DATE_ADD(v_tour_created_at, INTERVAL (FLOOR(RAND() * 48)) HOUR)
                );

                -- Insertar boleta electrónica
                INSERT INTO electronic_tickets (reservation_id, series, number, total_amount, issued_at, status, created_at, updated_at)
                VALUES (
                    v_reservation_id,
                    'B001',
                    LPAD(v_ticket_number, 8, '0'),
                    v_total_price,
                    DATE_ADD(v_tour_created_at, INTERVAL (FLOOR(RAND() * 2)) HOUR),
                    'ISSUED',
                    DATE_ADD(v_tour_created_at, INTERVAL (FLOOR(RAND() * 2)) HOUR),
                    DATE_ADD(v_tour_created_at, INTERVAL (FLOOR(RAND() * 2)) HOUR)
                );
            END IF;

            SET @r = @r + 1;
        END WHILE;

    END LOOP;

    CLOSE cur_tours;
END$$

DELIMITER ;

CALL seed_reservations();
DROP PROCEDURE IF EXISTS seed_reservations;

-- =============================================================================
-- 5. REACTIVAR FOREIGN KEY CHECKS
-- =============================================================================
SET FOREIGN_KEY_CHECKS = 1;

-- =============================================================================
-- 6. VERIFICACIÓN – Conteo final de registros
-- =============================================================================
SELECT 'employee_types' AS tabla, COUNT(*) AS registros FROM employee_types
UNION ALL
SELECT 'employees', COUNT(*) FROM employees
UNION ALL
SELECT 'tours', COUNT(*) FROM tours
UNION ALL
SELECT 'reservations', COUNT(*) FROM reservations
UNION ALL
SELECT 'reserved_seats', COUNT(*) FROM reserved_seats
UNION ALL
SELECT 'reservation_items', COUNT(*) FROM reservation_items
UNION ALL
SELECT 'electronic_tickets', COUNT(*) FROM electronic_tickets;
