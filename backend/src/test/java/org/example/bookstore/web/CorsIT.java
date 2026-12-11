package org.example.bookstore.web;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "app.cors.allowed-origins=https://shop.example.com,http://localhost:4300")
@AutoConfigureMockMvc
@AutoConfigureTestDatabase // embedded H2 with a unique name per Spring context
class CorsIT {

    @Autowired
    MockMvc mockMvc;

    @Test
    void post_fromAllowedOrigin_isAccepted() throws Exception {
        mockMvc.perform(post("/api/carts").header(HttpHeaders.ORIGIN, "https://shop.example.com"))
                .andExpect(status().isCreated())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "https://shop.example.com"));
    }

    @Test
    void post_fromUnknownOrigin_isRejected() throws Exception {
        mockMvc.perform(post("/api/carts").header(HttpHeaders.ORIGIN, "https://evil.example.com"))
                .andExpect(status().isForbidden());
    }

    @Test
    void preflight_fromAllowedOrigin_allowsPut() throws Exception {
        mockMvc.perform(options("/api/carts/1/items/1")
                        .header(HttpHeaders.ORIGIN, "http://localhost:4300")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "PUT"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:4300"));
    }
}
