package org.example.bookstore.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.example.bookstore.domain.Book;
import org.example.bookstore.web.dto.AddCartItemRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase // embedded H2 with a unique name per Spring context
class CartControllerIT {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    ObjectMapper objectMapper;

    @Test
    void cartFlow_addItem_and_checkout() throws Exception {
        // Create a book
        Book book = Book.builder()
                .title("DDD")
                .author("Eric Evans")
                .isbn("9780321125217")
                .price(new BigDecimal("55.00"))
                .stock(5)
                .build();

        String createdBook = mockMvc.perform(post("/api/books")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(book)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long bookId = objectMapper.readTree(createdBook).get("id").asLong();

        // Create a cart
        String createdCart = mockMvc.perform(post("/api/carts"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andReturn().getResponse().getContentAsString();
        long cartId = objectMapper.readTree(createdCart).get("id").asLong();

        // Add item
        AddCartItemRequest add = new AddCartItemRequest(bookId, 2);
        String cartAfterAdd = mockMvc.perform(post("/api/carts/{id}/items", cartId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(add)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items", hasSize(1)))
                .andReturn().getResponse().getContentAsString();

        JsonNode items = objectMapper.readTree(cartAfterAdd).get("items");
        long itemId = items.get(0).get("id").asLong();

        // Update quantity
        String cartAfterUpdate = mockMvc.perform(put("/api/carts/{id}/items/{itemId}", cartId, itemId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"quantity\":3}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].quantity", is(3)))
                .andReturn().getResponse().getContentAsString();

        // Remove item
        String cartAfterRemove = mockMvc.perform(delete("/api/carts/{id}/items/{itemId}", cartId, itemId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items", hasSize(0)))
                .andReturn().getResponse().getContentAsString();

        // Add again and checkout
        mockMvc.perform(post("/api/carts/{id}/items", cartId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new AddCartItemRequest(bookId, 2))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items", hasSize(1)));

        mockMvc.perform(post("/api/carts/{id}/checkout", cartId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andExpect(jsonPath("$.totalAmount", is(110.00)));
    }
}
